# Tutti Mission Control mocks

<!-- Cast: Home lab and Personal. Studio MC-07, Air MC-12, Mini MC-18 and Pro MC-24 are fictional fixtures. Catalog: Build v3.4, Test v2.1 and Test v2.0. Clock: 2026-12-22, 10:15 UTC. -->
Open [the gallery](index.html) from disk. Start with [Live](pages/live/default.html), [Board](pages/board/default.html) or [Review](pages/review/default.html). Use the state selector, or press T to change theme. Append `?theme=dark&chrome=0` for a product-only view. Escape closes dialogs.

## Reference

The [Magic Patterns prototype](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT) defines the visible UI. The `prototype` entries in [manifest.json](manifest.json) map its named starting views to static files. Other examples capture interactions or illustrate additional states with the same components. These HTML files never contact Tutti or submit work.

The Home lab board uses Studio, Air, Mini and Pro. At 10:15 UTC on 22 December 2026, workflow #34 is waiting for capacity. Review follows #30, Generate release notes. The example catalog includes Build v3.4, Test v2.1 and Test v2.0.

The [Factory walkthrough](../design-iterations/057-factory.md) compares two separate fictional ledgers. Loft, Desk and Spare are read-only Tutti peers. Arrow keys inspect the plot, Enter shows a row, and the outcome key filters recent jobs.

[Choose a board](dialogs/boards/default.html) supports searching, selecting and creating fictional examples. Only the selected example name travels with this tab when browser session storage is available. Signing out clears it. Use sample names. Saving an issue or completing pairing here opens an illustrative record with fixed text. The interactive design retains edits until it is reset.

## Open questions and assumptions

The prototype exposes owner sign-in and session errors. It has no password reset, dedicated settings, notification center or standalone HTTP error routes. The gallery keeps access errors on sign-in, settings in the layout editor and messages in the existing notification strip. The mocks freeze timers and show state transitions through links. Gallery controls sit outside the product.

## Visual checks

The state selector in [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) exposes 746 named views. This gallery contains 795 states across 20 screens. Use these links to open a view without the gallery controls.

| Magic Patterns view | Static HTML |
| --- | --- |
| Live | [Dark](pages/live/default.html?theme=dark&chrome=0) · [Light](pages/live/default.html?theme=light&chrome=0) |
| Local owner | [Dark](pages/live/local.html?theme=dark&chrome=0) · [Light](pages/live/local.html?theme=light&chrome=0) |
| Loading | [Dark](pages/live/loading.html?theme=dark&chrome=0) · [Light](pages/live/loading.html?theme=light&chrome=0) |
| Missing | [Dark](pages/live/missing.html?theme=dark&chrome=0) · [Light](pages/live/missing.html?theme=light&chrome=0) |
| Error | [Dark](pages/live/error.html?theme=dark&chrome=0) · [Light](pages/live/error.html?theme=light&chrome=0) |
| Boards · Personal | [Dark](pages/live/empty.html?theme=dark&chrome=0) · [Light](pages/live/empty.html?theme=light&chrome=0) |
| Counts · partial coverage | [Dark](pages/live/partial.html?theme=dark&chrome=0) · [Light](pages/live/partial.html?theme=light&chrome=0) |
| Live · connection lost | [Dark](pages/live/offline.html?theme=dark&chrome=0) · [Light](pages/live/offline.html?theme=light&chrome=0) |
| Reconnecting | [Dark](pages/live/reconnecting.html?theme=dark&chrome=0) · [Light](pages/live/reconnecting.html?theme=light&chrome=0) |
| Live · access denied | [Dark](pages/live/forbidden.html?theme=dark&chrome=0) · [Light](pages/live/forbidden.html?theme=light&chrome=0) |
| Counts · selected work | [Dark](pages/live/selected.html?theme=dark&chrome=0) · [Light](pages/live/selected.html?theme=light&chrome=0) |
| Live machine · Studio | [Dark](pages/live/machine.html?theme=dark&chrome=0) · [Light](pages/live/machine.html?theme=light&chrome=0) |
| Faults | [Dark](pages/live/faults.html?theme=dark&chrome=0) · [Light](pages/live/faults.html?theme=light&chrome=0) |
| Chart table | [Dark](pages/live/table.html?theme=dark&chrome=0) · [Light](pages/live/table.html?theme=light&chrome=0) |
| Factory | [Dark](pages/live/factory.html?theme=dark&chrome=0) · [Light](pages/live/factory.html?theme=light&chrome=0) |
| Factory · Air | [Dark](pages/live/factory-air.html?theme=dark&chrome=0) · [Light](pages/live/factory-air.html?theme=light&chrome=0) |
| Factory · no history | [Dark](pages/live/factory-empty.html?theme=dark&chrome=0) · [Light](pages/live/factory-empty.html?theme=light&chrome=0) |
| Factory · no matches | [Dark](pages/live/factory-no-results.html?theme=dark&chrome=0) · [Light](pages/live/factory-no-results.html?theme=light&chrome=0) |
| Factory · loading | [Dark](pages/live/factory-loading.html?theme=dark&chrome=0) · [Light](pages/live/factory-loading.html?theme=light&chrome=0) |
| Factory · expired | [Dark](pages/live/factory-expired.html?theme=dark&chrome=0) · [Light](pages/live/factory-expired.html?theme=light&chrome=0) |
| Factory · unavailable | [Dark](pages/live/factory-unavailable.html?theme=dark&chrome=0) · [Light](pages/live/factory-unavailable.html?theme=light&chrome=0) |
| Factory · failed read | [Dark](pages/live/factory-error.html?theme=dark&chrome=0) · [Light](pages/live/factory-error.html?theme=light&chrome=0) |
| Factory · failures | [Dark](pages/live/factory-failed.html?theme=dark&chrome=0) · [Light](pages/live/factory-failed.html?theme=light&chrome=0) |
| Factory · missing readings | [Dark](pages/live/factory-partial.html?theme=dark&chrome=0) · [Light](pages/live/factory-partial.html?theme=light&chrome=0) |
| Factory · at capacity | [Dark](pages/live/factory-capacity.html?theme=dark&chrome=0) · [Light](pages/live/factory-capacity.html?theme=light&chrome=0) |
| Factory · full history | [Dark](pages/live/factory-long.html?theme=dark&chrome=0) · [Light](pages/live/factory-long.html?theme=light&chrome=0) |
| Factory · sharing off | [Dark](pages/live/factory-disabled.html?theme=dark&chrome=0) · [Light](pages/live/factory-disabled.html?theme=light&chrome=0) |
| Factory · local owner | [Dark](pages/live/factory-local.html?theme=dark&chrome=0) · [Light](pages/live/factory-local.html?theme=light&chrome=0) |
| Boards · opening | [Dark](pages/live/board-loading.html?theme=dark&chrome=0) · [Light](pages/live/board-loading.html?theme=light&chrome=0) |
| Boards · open failed | [Dark](pages/live/board-failed.html?theme=dark&chrome=0) · [Light](pages/live/board-failed.html?theme=light&chrome=0) |
| Boards · created | [Dark](pages/live/created.html?theme=dark&chrome=0) · [Light](pages/live/created.html?theme=light&chrome=0) |
| Boards · paired | [Dark](pages/live/paired.html?theme=dark&chrome=0) · [Light](pages/live/paired.html?theme=light&chrome=0) |
| Boards · unselected | [Dark](pages/live/unselected.html?theme=dark&chrome=0) · [Light](pages/live/unselected.html?theme=light&chrome=0) |
| Private Live | [Dark](pages/live/drafts.html?theme=dark&chrome=0) · [Light](pages/live/drafts.html?theme=light&chrome=0) |
| Released issue · follow | [Dark](pages/live/issued.html?theme=dark&chrome=0) · [Light](pages/live/issued.html?theme=light&chrome=0) |
| Released issue · follow 24 | [Dark](pages/live/issued-24.html?theme=dark&chrome=0) · [Light](pages/live/issued-24.html?theme=light&chrome=0) |
| Released issue · follow 35 | [Dark](pages/live/issued-35.html?theme=dark&chrome=0) · [Light](pages/live/issued-35.html?theme=light&chrome=0) |
| Released issue · follow first board | [Dark](pages/live/issued-first.html?theme=dark&chrome=0) · [Light](pages/live/issued-first.html?theme=light&chrome=0) |
| Released issue · follow offline | [Dark](pages/live/issued-offline.html?theme=dark&chrome=0) · [Light](pages/live/issued-offline.html?theme=light&chrome=0) |
| Job opened · Live | [Dark](pages/live/job.html?theme=dark&chrome=0) · [Light](pages/live/job.html?theme=light&chrome=0) |
| Job opened · Live Mini | [Dark](pages/live/job-mini.html?theme=dark&chrome=0) · [Light](pages/live/job-mini.html?theme=light&chrome=0) |
| Job opened · Live first board | [Dark](pages/live/job-first.html?theme=dark&chrome=0) · [Light](pages/live/job-first.html?theme=light&chrome=0) |
| Job opened · Live another | [Dark](pages/live/job-another.html?theme=dark&chrome=0) · [Light](pages/live/job-another.html?theme=light&chrome=0) |
| Workflow opened · Live | [Dark](pages/live/flow.html?theme=dark&chrome=0) · [Light](pages/live/flow.html?theme=light&chrome=0) |
| Workflow opened · Live Mini | [Dark](pages/live/flow-mini.html?theme=dark&chrome=0) · [Light](pages/live/flow-mini.html?theme=light&chrome=0) |
| Workflow opened · Live Test | [Dark](pages/live/flow-test.html?theme=dark&chrome=0) · [Light](pages/live/flow-test.html?theme=light&chrome=0) |
| Workflow opened · Live replacement | [Dark](pages/live/flow-updated.html?theme=dark&chrome=0) · [Light](pages/live/flow-updated.html?theme=light&chrome=0) |
| Workflow opened · Live Report | [Dark](pages/live/flow-report.html?theme=dark&chrome=0) · [Light](pages/live/flow-report.html?theme=light&chrome=0) |
| Workflow opened · Live Pro | [Dark](pages/live/flow-pro.html?theme=dark&chrome=0) · [Light](pages/live/flow-pro.html?theme=light&chrome=0) |
| Workflow opened · Live Release | [Dark](pages/live/flow-large.html?theme=dark&chrome=0) · [Light](pages/live/flow-large.html?theme=light&chrome=0) |
| Workflow opened · Live another | [Dark](pages/live/flow-another.html?theme=dark&chrome=0) · [Light](pages/live/flow-another.html?theme=light&chrome=0) |
| Follow · 23 | [Dark](pages/live/follow-23.html?theme=dark&chrome=0) · [Light](pages/live/follow-23.html?theme=light&chrome=0) |
| Follow · 26 | [Dark](pages/live/follow-26.html?theme=dark&chrome=0) · [Light](pages/live/follow-26.html?theme=light&chrome=0) |
| Follow · 27 | [Dark](pages/live/follow-27.html?theme=dark&chrome=0) · [Light](pages/live/follow-27.html?theme=light&chrome=0) |
| Follow · 28 | [Dark](pages/live/follow-28.html?theme=dark&chrome=0) · [Light](pages/live/follow-28.html?theme=light&chrome=0) |
| Follow · 29 | [Dark](pages/live/follow-29.html?theme=dark&chrome=0) · [Light](pages/live/follow-29.html?theme=light&chrome=0) |
| Follow · 30 | [Dark](pages/live/follow-30.html?theme=dark&chrome=0) · [Light](pages/live/follow-30.html?theme=light&chrome=0) |
| Follow · 31 | [Dark](pages/live/follow-31.html?theme=dark&chrome=0) · [Light](pages/live/follow-31.html?theme=light&chrome=0) |
| Follow · 32 | [Dark](pages/live/follow-32.html?theme=dark&chrome=0) · [Light](pages/live/follow-32.html?theme=light&chrome=0) |
| Follow · 33 | [Dark](pages/live/follow-33.html?theme=dark&chrome=0) · [Light](pages/live/follow-33.html?theme=light&chrome=0) |
| Follow · 34 | [Dark](pages/live/follow-34.html?theme=dark&chrome=0) · [Light](pages/live/follow-34.html?theme=light&chrome=0) |
| Live machine · Air | [Dark](pages/live/filter-air.html?theme=dark&chrome=0) · [Light](pages/live/filter-air.html?theme=light&chrome=0) |
| Live machine · Mini | [Dark](pages/live/filter-mini.html?theme=dark&chrome=0) · [Light](pages/live/filter-mini.html?theme=light&chrome=0) |
| Live machine · Pro | [Dark](pages/live/filter-pro.html?theme=dark&chrome=0) · [Light](pages/live/filter-pro.html?theme=light&chrome=0) |
| Live machine · renamed | [Dark](pages/live/filter-renamed.html?theme=dark&chrome=0) · [Light](pages/live/filter-renamed.html?theme=light&chrome=0) |
| Live machine · matching names | [Dark](pages/live/filter-duplicate.html?theme=dark&chrome=0) · [Light](pages/live/filter-duplicate.html?theme=light&chrome=0) |
| Live machine · unknown API | [Dark](pages/live/filter-unknown.html?theme=dark&chrome=0) · [Light](pages/live/filter-unknown.html?theme=light&chrome=0) |
| Live machine · peers | [Dark](pages/live/peers.html?theme=dark&chrome=0) · [Light](pages/live/peers.html?theme=light&chrome=0) |
| Live machine · expired | [Dark](pages/live/filter-expired.html?theme=dark&chrome=0) · [Light](pages/live/filter-expired.html?theme=light&chrome=0) |
| Live machine · no free slots | [Dark](pages/live/filter-capacity.html?theme=dark&chrome=0) · [Light](pages/live/filter-capacity.html?theme=light&chrome=0) |
| Live machine · no discovery | [Dark](pages/live/filter-off.html?theme=dark&chrome=0) · [Light](pages/live/filter-off.html?theme=light&chrome=0) |
| Live machine · connector offline | [Dark](pages/live/filter-lost.html?theme=dark&chrome=0) · [Light](pages/live/filter-lost.html?theme=light&chrome=0) |
| Live · session expired | [Dark](pages/live/session-lost.html?theme=dark&chrome=0) · [Light](pages/live/session-lost.html?theme=light&chrome=0) |
| Live · interrupted run view | [Dark](pages/live/paused-run.html?theme=dark&chrome=0) · [Light](pages/live/paused-run.html?theme=light&chrome=0) |
| Live · interrupted machine view | [Dark](pages/live/paused-machine.html?theme=dark&chrome=0) · [Light](pages/live/paused-machine.html?theme=light&chrome=0) |
| Live · interrupted retry | [Dark](pages/live/fail-once.html?theme=dark&chrome=0) · [Light](pages/live/fail-once.html?theme=light&chrome=0) |
| Live · expired position | [Dark](pages/live/expired-cursor.html?theme=dark&chrome=0) · [Light](pages/live/expired-cursor.html?theme=light&chrome=0) |
| Live · access lost on retry | [Dark](pages/live/resume-denied.html?theme=dark&chrome=0) · [Light](pages/live/resume-denied.html?theme=light&chrome=0) |
| Live · sign in on retry | [Dark](pages/live/resume-expired.html?theme=dark&chrome=0) · [Light](pages/live/resume-expired.html?theme=light&chrome=0) |
| Live · checking authorization | [Dark](pages/live/checking-access.html?theme=dark&chrome=0) · [Light](pages/live/checking-access.html?theme=light&chrome=0) |
| Live · checking permissions | [Dark](pages/live/checking-targets.html?theme=dark&chrome=0) · [Light](pages/live/checking-targets.html?theme=light&chrome=0) |
| Live · requesting first snapshot | [Dark](pages/live/initial-read.html?theme=dark&chrome=0) · [Light](pages/live/initial-read.html?theme=light&chrome=0) |
| Live · no snapshot available | [Dark](pages/live/initial-error.html?theme=dark&chrome=0) · [Light](pages/live/initial-error.html?theme=light&chrome=0) |
| Live · replacing snapshot | [Dark](pages/live/resync.html?theme=dark&chrome=0) · [Light](pages/live/resync.html?theme=light&chrome=0) |
| Live · updates caught up | [Dark](pages/live/resumed.html?theme=dark&chrome=0) · [Light](pages/live/resumed.html?theme=light&chrome=0) |
| Live · new snapshot ready | [Dark](pages/live/replaced.html?theme=dark&chrome=0) · [Light](pages/live/replaced.html?theme=light&chrome=0) |
| Live · delivery details | [Dark](pages/live/continuity.html?theme=dark&chrome=0) · [Light](pages/live/continuity.html?theme=light&chrome=0) |
| Live · subscribing | [Dark](pages/live/connecting.html?theme=dark&chrome=0) · [Light](pages/live/connecting.html?theme=light&chrome=0) |
| Live · duplicate delivery ignored | [Dark](pages/live/late-batch.html?theme=dark&chrome=0) · [Light](pages/live/late-batch.html?theme=light&chrome=0) |
| Live · missing update | [Dark](pages/live/behind.html?theme=dark&chrome=0) · [Light](pages/live/behind.html?theme=light&chrome=0) |
| Live · subscription failed | [Dark](pages/live/resume-error.html?theme=dark&chrome=0) · [Light](pages/live/resume-error.html?theme=light&chrome=0) |
| Live · capabilities unavailable | [Dark](pages/live/target-error.html?theme=dark&chrome=0) · [Light](pages/live/target-error.html?theme=light&chrome=0) |
| Live · permissions changed | [Dark](pages/live/target-change.html?theme=dark&chrome=0) · [Light](pages/live/target-change.html?theme=light&chrome=0) |
| Live · local connection lost | [Dark](pages/live/local-offline.html?theme=dark&chrome=0) · [Light](pages/live/local-offline.html?theme=light&chrome=0) |
| Live · starting again | [Dark](pages/live/new-snapshot.html?theme=dark&chrome=0) · [Light](pages/live/new-snapshot.html?theme=light&chrome=0) |
| Live · replacement failed | [Dark](pages/live/repeat-snapshot.html?theme=dark&chrome=0) · [Light](pages/live/repeat-snapshot.html?theme=light&chrome=0) |
| Live · stream not ready | [Dark](pages/live/opening-stream.html?theme=dark&chrome=0) · [Light](pages/live/opening-stream.html?theme=light&chrome=0) |
| Live · trusted local access | [Dark](pages/live/local-retry.html?theme=dark&chrome=0) · [Light](pages/live/local-retry.html?theme=light&chrome=0) |
| Live · filtered recovery | [Dark](pages/live/resume-scope.html?theme=dark&chrome=0) · [Light](pages/live/resume-scope.html?theme=light&chrome=0) |
| Live · owner check failed | [Dark](pages/live/locked.html?theme=dark&chrome=0) · [Light](pages/live/locked.html?theme=light&chrome=0) |
| Live · working connection | [Dark](pages/live/verified.html?theme=dark&chrome=0) · [Light](pages/live/verified.html?theme=light&chrome=0) |
| Live · unconfirmed request | [Dark](pages/live/lost-receipt.html?theme=dark&chrome=0) · [Light](pages/live/lost-receipt.html?theme=light&chrome=0) |
| Counts · tracked workflow | [Dark](pages/live/tracked.html?theme=dark&chrome=0) · [Light](pages/live/tracked.html?theme=light&chrome=0) |
| Counts · accepted only | [Dark](pages/live/acceptance.html?theme=dark&chrome=0) · [Light](pages/live/acceptance.html?theme=light&chrome=0) |
| Counts · silent reporter | [Dark](pages/live/quiet.html?theme=dark&chrome=0) · [Light](pages/live/quiet.html?theme=light&chrome=0) |
| Counts · matching job IDs | [Dark](pages/live/same-id.html?theme=dark&chrome=0) · [Light](pages/live/same-id.html?theme=light&chrome=0) |
| Counts · unknown membership | [Dark](pages/live/unlisted.html?theme=dark&chrome=0) · [Light](pages/live/unlisted.html?theme=light&chrome=0) |
| Counts · measured zeros | [Dark](pages/live/zeros.html?theme=dark&chrome=0) · [Light](pages/live/zeros.html?theme=light&chrome=0) |
| Counts · two minutes | [Dark](pages/live/threshold.html?theme=dark&chrome=0) · [Light](pages/live/threshold.html?theme=light&chrome=0) |
| Counts · just expired | [Dark](pages/live/expired-reading.html?theme=dark&chrome=0) · [Light](pages/live/expired-reading.html?theme=light&chrome=0) |
| Counts · late arrival | [Dark](pages/live/late.html?theme=dark&chrome=0) · [Light](pages/live/late.html?theme=light&chrome=0) |
| Counts · all reports | [Dark](pages/live/readings.html?theme=dark&chrome=0) · [Light](pages/live/readings.html?theme=light&chrome=0) |
| Counts · no reports | [Dark](pages/live/nobody.html?theme=dark&chrome=0) · [Light](pages/live/nobody.html?theme=light&chrome=0) |
| Counts · missing waiting | [Dark](pages/live/sparse.html?theme=dark&chrome=0) · [Light](pages/live/sparse.html?theme=light&chrome=0) |
| Counts · lost coverage | [Dark](pages/live/gaps.html?theme=dark&chrome=0) · [Light](pages/live/gaps.html?theme=light&chrome=0) |
| Counts · earlier baseline | [Dark](pages/live/baseline.html?theme=dark&chrome=0) · [Light](pages/live/baseline.html?theme=light&chrome=0) |
| Counts · before first report | [Dark](pages/live/before.html?theme=dark&chrome=0) · [Light](pages/live/before.html?theme=light&chrome=0) |
| Counts · single report | [Dark](pages/live/single-sample.html?theme=dark&chrome=0) · [Light](pages/live/single-sample.html?theme=light&chrome=0) |
| Counts · different reporters | [Dark](pages/live/staggered.html?theme=dark&chrome=0) · [Light](pages/live/staggered.html?theme=light&chrome=0) |
| Counts · independent freshness | [Dark](pages/live/independent.html?theme=dark&chrome=0) · [Light](pages/live/independent.html?theme=light&chrome=0) |
| Counts · same-time delivery | [Dark](pages/live/tied.html?theme=dark&chrome=0) · [Light](pages/live/tied.html?theme=light&chrome=0) |
| Counts · repeated report | [Dark](pages/live/report-order.html?theme=dark&chrome=0) · [Light](pages/live/report-order.html?theme=light&chrome=0) |
| Counts · cancellation | [Dark](pages/live/cancelled.html?theme=dark&chrome=0) · [Light](pages/live/cancelled.html?theme=light&chrome=0) |
| Counts · open waits | [Dark](pages/live/many-waits.html?theme=dark&chrome=0) · [Light](pages/live/many-waits.html?theme=light&chrome=0) |
| Counts · completed only | [Dark](pages/live/finished-only.html?theme=dark&chrome=0) · [Light](pages/live/finished-only.html?theme=light&chrome=0) |
| Counts · blocked only | [Dark](pages/live/blocked-only.html?theme=dark&chrome=0) · [Light](pages/live/blocked-only.html?theme=light&chrome=0) |
| Counts · no tracked jobs | [Dark](pages/live/idle-source.html?theme=dark&chrome=0) · [Light](pages/live/idle-source.html?theme=light&chrome=0) |
| Counts · parallel steps | [Dark](pages/live/two-steps.html?theme=dark&chrome=0) · [Light](pages/live/two-steps.html?theme=light&chrome=0) |
| Counts · mixed demand | [Dark](pages/live/combined-wait.html?theme=dark&chrome=0) · [Light](pages/live/combined-wait.html?theme=light&chrome=0) |
| Counts · held reading | [Dark](pages/live/point.html?theme=dark&chrome=0) · [Light](pages/live/point.html?theme=light&chrome=0) |
| Counts · selected table row | [Dark](pages/live/point-table.html?theme=dark&chrome=0) · [Light](pages/live/point-table.html?theme=light&chrome=0) |
| Counts · trailing five minutes | [Dark](pages/live/range-five.html?theme=dark&chrome=0) · [Light](pages/live/range-five.html?theme=light&chrome=0) |
| Counts · trailing thirty minutes | [Dark](pages/live/range-thirty.html?theme=dark&chrome=0) · [Light](pages/live/range-thirty.html?theme=light&chrome=0) |
| Counts · source detail | [Dark](pages/live/evidence.html?theme=dark&chrome=0) · [Light](pages/live/evidence.html?theme=light&chrome=0) |
| Counts · job detail | [Dark](pages/live/contributors.html?theme=dark&chrome=0) · [Light](pages/live/contributors.html?theme=light&chrome=0) |
| Counts · expired baseline | [Dark](pages/live/older-only.html?theme=dark&chrome=0) · [Light](pages/live/older-only.html?theme=light&chrome=0) |
| Counts · waiting only | [Dark](pages/live/one-sided.html?theme=dark&chrome=0) · [Light](pages/live/one-sided.html?theme=light&chrome=0) |
| Counts · large values | [Dark](pages/live/burst.html?theme=dark&chrome=0) · [Light](pages/live/burst.html?theme=light&chrome=0) |
| Counts · reported recovery | [Dark](pages/live/late-zero.html?theme=dark&chrome=0) · [Light](pages/live/late-zero.html?theme=light&chrome=0) |
| Counts · inclusive start | [Dark](pages/live/baseline-start.html?theme=dark&chrome=0) · [Light](pages/live/baseline-start.html?theme=light&chrome=0) |
| Counts · change at edge | [Dark](pages/live/source-edge.html?theme=dark&chrome=0) · [Light](pages/live/source-edge.html?theme=light&chrome=0) |
| Counts · unchanged values | [Dark](pages/live/same-level.html?theme=dark&chrome=0) · [Light](pages/live/same-level.html?theme=light&chrome=0) |
| Events · selected queue | [Dark](pages/live/event-open.html?theme=dark&chrome=0) · [Light](pages/live/event-open.html?theme=light&chrome=0) |
| Events · job started before report | [Dark](pages/live/event-run.html?theme=dark&chrome=0) · [Light](pages/live/event-run.html?theme=light&chrome=0) |
| Events · delayed observation | [Dark](pages/live/event-late.html?theme=dark&chrome=0) · [Light](pages/live/event-late.html?theme=light&chrome=0) |
| Events · equal observation times | [Dark](pages/live/event-tie.html?theme=dark&chrome=0) · [Light](pages/live/event-tie.html?theme=light&chrome=0) |
| Events · same delivery repeated | [Dark](pages/live/event-retry.html?theme=dark&chrome=0) · [Light](pages/live/event-retry.html?theme=light&chrome=0) |
| Events · no command history | [Dark](pages/live/event-unknown.html?theme=dark&chrome=0) · [Light](pages/live/event-unknown.html?theme=light&chrome=0) |
| Events · no faults for run | [Dark](pages/live/event-empty.html?theme=dark&chrome=0) · [Light](pages/live/event-empty.html?theme=light&chrome=0) |
| Events · waiting on approval | [Dark](pages/live/event-cause.html?theme=dark&chrome=0) · [Light](pages/live/event-cause.html?theme=light&chrome=0) |
| Events · unreported wait cause | [Dark](pages/live/event-missing.html?theme=dark&chrome=0) · [Light](pages/live/event-missing.html?theme=light&chrome=0) |
| Events · interrupted claimant | [Dark](pages/live/event-interrupted.html?theme=dark&chrome=0) · [Light](pages/live/event-interrupted.html?theme=light&chrome=0) |
| Events · resumed report | [Dark](pages/live/event-resumed.html?theme=dark&chrome=0) · [Light](pages/live/event-resumed.html?theme=light&chrome=0) |
| Events · command confirmed later | [Dark](pages/live/event-claimed.html?theme=dark&chrome=0) · [Light](pages/live/event-claimed.html?theme=light&chrome=0) |
| Events · matching machine names | [Dark](pages/live/event-names.html?theme=dark&chrome=0) · [Light](pages/live/event-names.html?theme=light&chrome=0) |
| Events · busy event log | [Dark](pages/live/event-many.html?theme=dark&chrome=0) · [Light](pages/live/event-many.html?theme=light&chrome=0) |
| Events · several faults | [Dark](pages/live/event-multiple.html?theme=dark&chrome=0) · [Light](pages/live/event-multiple.html?theme=light&chrome=0) |
| Events · outside the short range | [Dark](pages/live/event-distant.html?theme=dark&chrome=0) · [Light](pages/live/event-distant.html?theme=light&chrome=0) |
| Events · failed check | [Dark](pages/live/event-failed.html?theme=dark&chrome=0) · [Light](pages/live/event-failed.html?theme=light&chrome=0) |
| Events · failure evidence | [Dark](pages/live/event-detail.html?theme=dark&chrome=0) · [Light](pages/live/event-detail.html?theme=light&chrome=0) |
| Review | [Dark](pages/review/default.html?theme=dark&chrome=0) · [Light](pages/review/default.html?theme=light&chrome=0) |
| Stale | [Dark](pages/review/stale.html?theme=dark&chrome=0) · [Light](pages/review/stale.html?theme=light&chrome=0) |
| Refresh failed | [Dark](pages/review/refresh-failed.html?theme=dark&chrome=0) · [Light](pages/review/refresh-failed.html?theme=light&chrome=0) |
| Review run · 26 | [Dark](pages/review/trace-26.html?theme=dark&chrome=0) · [Light](pages/review/trace-26.html?theme=light&chrome=0) |
| Review run · 27 | [Dark](pages/review/trace-27.html?theme=dark&chrome=0) · [Light](pages/review/trace-27.html?theme=light&chrome=0) |
| Review run · 28 | [Dark](pages/review/trace-28.html?theme=dark&chrome=0) · [Light](pages/review/trace-28.html?theme=light&chrome=0) |
| Review run · 29 | [Dark](pages/review/trace-29.html?theme=dark&chrome=0) · [Light](pages/review/trace-29.html?theme=light&chrome=0) |
| Review run · 30 | [Dark](pages/review/trace-30.html?theme=dark&chrome=0) · [Light](pages/review/trace-30.html?theme=light&chrome=0) |
| Review run · 31 | [Dark](pages/review/trace-31.html?theme=dark&chrome=0) · [Light](pages/review/trace-31.html?theme=light&chrome=0) |
| Trace · blocked then queued | [Dark](pages/review/inspect-wait.html?theme=dark&chrome=0) · [Light](pages/review/inspect-wait.html?theme=light&chrome=0) |
| Trace · unknown queue entry | [Dark](pages/review/inspect-missing-queue.html?theme=dark&chrome=0) · [Light](pages/review/inspect-missing-queue.html?theme=light&chrome=0) |
| Trace · start unobserved | [Dark](pages/review/inspect-missing-start.html?theme=dark&chrome=0) · [Light](pages/review/inspect-missing-start.html?theme=light&chrome=0) |
| Trace · immediate start | [Dark](pages/review/inspect-instant.html?theme=dark&chrome=0) · [Light](pages/review/inspect-instant.html?theme=light&chrome=0) |
| Trace · workflow refused | [Dark](pages/review/inspect-refused.html?theme=dark&chrome=0) · [Light](pages/review/inspect-refused.html?theme=light&chrome=0) |
| Trace · permission withdrawn | [Dark](pages/review/inspect-permission.html?theme=dark&chrome=0) · [Light](pages/review/inspect-permission.html?theme=light&chrome=0) |
| Trace · answer private | [Dark](pages/review/inspect-private.html?theme=dark&chrome=0) · [Light](pages/review/inspect-private.html?theme=light&chrome=0) |
| Trace · explicit answer | [Dark](pages/review/inspect-shared.html?theme=dark&chrome=0) · [Light](pages/review/inspect-shared.html?theme=light&chrome=0) |
| Trace · bounded answer | [Dark](pages/review/inspect-truncated.html?theme=dark&chrome=0) · [Light](pages/review/inspect-truncated.html?theme=light&chrome=0) |
| Trace · sharing blocked | [Dark](pages/review/inspect-policy.html?theme=dark&chrome=0) · [Light](pages/review/inspect-policy.html?theme=light&chrome=0) |
| Trace · answer unavailable | [Dark](pages/review/inspect-no-answer.html?theme=dark&chrome=0) · [Light](pages/review/inspect-no-answer.html?theme=light&chrome=0) |
| Trace · reported failure | [Dark](pages/review/inspect-failed-run.html?theme=dark&chrome=0) · [Light](pages/review/inspect-failed-run.html?theme=light&chrome=0) |
| Trace · execution unreported | [Dark](pages/review/inspect-missing-executor.html?theme=dark&chrome=0) · [Light](pages/review/inspect-missing-executor.html?theme=light&chrome=0) |
| Trace · remote executor | [Dark](pages/review/inspect-remote.html?theme=dark&chrome=0) · [Light](pages/review/inspect-remote.html?theme=light&chrome=0) |
| Trace · same instant | [Dark](pages/review/inspect-same-time.html?theme=dark&chrome=0) · [Light](pages/review/inspect-same-time.html?theme=light&chrome=0) |
| Trace · repeat acknowledged | [Dark](pages/review/inspect-repeat.html?theme=dark&chrome=0) · [Light](pages/review/inspect-repeat.html?theme=light&chrome=0) |
| Trace · released issue | [Dark](pages/review/inspect-issues.html?theme=dark&chrome=0) · [Light](pages/review/inspect-issues.html?theme=light&chrome=0) |
| Trace · translated result | [Dark](pages/review/inspect-translated.html?theme=dark&chrome=0) · [Light](pages/review/inspect-translated.html?theme=light&chrome=0) |
| Trace · long local ID | [Dark](pages/review/inspect-long-id.html?theme=dark&chrome=0) · [Light](pages/review/inspect-long-id.html?theme=light&chrome=0) |
| Trace · many reports | [Dark](pages/review/inspect-scroll.html?theme=dark&chrome=0) · [Light](pages/review/inspect-scroll.html?theme=light&chrome=0) |
| Trace · same name | [Dark](pages/review/inspect-renamed.html?theme=dark&chrome=0) · [Light](pages/review/inspect-renamed.html?theme=light&chrome=0) |
| Trace · previous claimant | [Dark](pages/review/inspect-retired.html?theme=dark&chrome=0) · [Light](pages/review/inspect-retired.html?theme=light&chrome=0) |
| Trace · missing phase boundary | [Dark](pages/review/inspect-wait-gap.html?theme=dark&chrome=0) · [Light](pages/review/inspect-wait-gap.html?theme=light&chrome=0) |
| Trace · queue entered twice | [Dark](pages/review/inspect-requeued.html?theme=dark&chrome=0) · [Light](pages/review/inspect-requeued.html?theme=light&chrome=0) |
| Trace · cancelled while blocked | [Dark](pages/review/inspect-cancelled-wait.html?theme=dark&chrome=0) · [Light](pages/review/inspect-cancelled-wait.html?theme=light&chrome=0) |
| Trace · unobserved middle | [Dark](pages/review/inspect-missing-span.html?theme=dark&chrome=0) · [Light](pages/review/inspect-missing-span.html?theme=light&chrome=0) |
| Trace · job ended before start | [Dark](pages/review/inspect-no-start.html?theme=dark&chrome=0) · [Light](pages/review/inspect-no-start.html?theme=light&chrome=0) |
| Trace · no open waits | [Dark](pages/review/inspect-wait-finished.html?theme=dark&chrome=0) · [Light](pages/review/inspect-wait-finished.html?theme=light&chrome=0) |
| Trace · start without queue | [Dark](pages/review/inspect-empty-wait.html?theme=dark&chrome=0) · [Light](pages/review/inspect-empty-wait.html?theme=light&chrome=0) |
| Trace · blocked after queue | [Dark](pages/review/inspect-wait-split.html?theme=dark&chrome=0) · [Light](pages/review/inspect-wait-split.html?theme=light&chrome=0) |
| Trace · replaced phase reason | [Dark](pages/review/inspect-finish-cycle.html?theme=dark&chrome=0) · [Light](pages/review/inspect-finish-cycle.html?theme=light&chrome=0) |
| Archive events · simultaneous observations | [Dark](pages/review/same-second.html?theme=dark&chrome=0) · [Light](pages/review/same-second.html?theme=light&chrome=0) |
| Archive events · failed job selected | [Dark](pages/review/failure-selected.html?theme=dark&chrome=0) · [Light](pages/review/failure-selected.html?theme=light&chrome=0) |
| Archive events · job start selected | [Dark](pages/review/start-selected.html?theme=dark&chrome=0) · [Light](pages/review/start-selected.html?theme=light&chrome=0) |
| Archive events · fault remains selected | [Dark](pages/review/faults-selected.html?theme=dark&chrome=0) · [Light](pages/review/faults-selected.html?theme=light&chrome=0) |
| Archive events · selected in table | [Dark](pages/review/tie-table.html?theme=dark&chrome=0) · [Light](pages/review/tie-table.html?theme=light&chrome=0) |
| Archive events · before the exchange | [Dark](pages/review/before-event.html?theme=dark&chrome=0) · [Light](pages/review/before-event.html?theme=light&chrome=0) |
| Archive events · after the exchange | [Dark](pages/review/after-event.html?theme=dark&chrome=0) · [Light](pages/review/after-event.html?theme=light&chrome=0) |
| Archive events · new job queued | [Dark](pages/review/exchange-end.html?theme=dark&chrome=0) · [Light](pages/review/exchange-end.html?theme=light&chrome=0) |
| Archive events · command unavailable | [Dark](pages/review/event-unknown.html?theme=dark&chrome=0) · [Light](pages/review/event-unknown.html?theme=light&chrome=0) |
| Archive events · parallel failures | [Dark](pages/review/two-faults.html?theme=dark&chrome=0) · [Light](pages/review/two-faults.html?theme=light&chrome=0) |
| Archive events · interruption selected | [Dark](pages/review/event-interruption.html?theme=dark&chrome=0) · [Light](pages/review/event-interruption.html?theme=light&chrome=0) |
| Archive events · late receipt | [Dark](pages/review/activity-delay.html?theme=dark&chrome=0) · [Light](pages/review/activity-delay.html?theme=light&chrome=0) |
| Archive events · only the boundary | [Dark](pages/review/event-edge.html?theme=dark&chrome=0) · [Light](pages/review/event-edge.html?theme=light&chrome=0) |
| Archive events · no faults at playhead | [Dark](pages/review/event-empty.html?theme=dark&chrome=0) · [Light](pages/review/event-empty.html?theme=light&chrome=0) |
| Work board | [Dark](pages/board/default.html?theme=dark&chrome=0) · [Light](pages/board/default.html?theme=light&chrome=0) |
| Board · local owner | [Dark](pages/board/local.html?theme=dark&chrome=0) · [Light](pages/board/local.html?theme=light&chrome=0) |
| Board · loading | [Dark](pages/board/loading.html?theme=dark&chrome=0) · [Light](pages/board/loading.html?theme=light&chrome=0) |
| Empty board | [Dark](pages/board/empty.html?theme=dark&chrome=0) · [Light](pages/board/empty.html?theme=light&chrome=0) |
| Board · open failed | [Dark](pages/board/error.html?theme=dark&chrome=0) · [Light](pages/board/error.html?theme=light&chrome=0) |
| Board · disconnected | [Dark](pages/board/offline.html?theme=dark&chrome=0) · [Light](pages/board/offline.html?theme=light&chrome=0) |
| Board · access denied | [Dark](pages/board/forbidden.html?theme=dark&chrome=0) · [Light](pages/board/forbidden.html?theme=light&chrome=0) |
| Board · Studio | [Dark](pages/board/selected.html?theme=dark&chrome=0) · [Light](pages/board/selected.html?theme=light&chrome=0) |
| Board · no matches | [Dark](pages/board/no-results.html?theme=dark&chrome=0) · [Light](pages/board/no-results.html?theme=light&chrome=0) |
| Board · full history | [Dark](pages/board/long.html?theme=dark&chrome=0) · [Light](pages/board/long.html?theme=light&chrome=0) |
| Board · long titles | [Dark](pages/board/edge.html?theme=dark&chrome=0) · [Light](pages/board/edge.html?theme=light&chrome=0) |
| First backlog | [Dark](pages/board/first.html?theme=dark&chrome=0) · [Light](pages/board/first.html?theme=light&chrome=0) |
| Private backlog | [Dark](pages/board/drafts.html?theme=dark&chrome=0) · [Light](pages/board/drafts.html?theme=light&chrome=0) |
| Board · needs attention | [Dark](pages/board/attention.html?theme=dark&chrome=0) · [Light](pages/board/attention.html?theme=light&chrome=0) |
| Board · ready | [Dark](pages/board/ready.html?theme=dark&chrome=0) · [Light](pages/board/ready.html?theme=light&chrome=0) |
| Board · permission changed | [Dark](pages/board/permission.html?theme=dark&chrome=0) · [Light](pages/board/permission.html?theme=light&chrome=0) |
| Board · version changed | [Dark](pages/board/version.html?theme=dark&chrome=0) · [Light](pages/board/version.html?theme=light&chrome=0) |
| Board · blocked | [Dark](pages/board/blocked.html?theme=dark&chrome=0) · [Light](pages/board/blocked.html?theme=light&chrome=0) |
| Board · backlog only | [Dark](pages/board/private.html?theme=dark&chrome=0) · [Light](pages/board/private.html?theme=light&chrome=0) |
| Board · interrupted | [Dark](pages/board/interrupted.html?theme=dark&chrome=0) · [Light](pages/board/interrupted.html?theme=light&chrome=0) |
| Board · refreshing | [Dark](pages/board/refreshing.html?theme=dark&chrome=0) · [Light](pages/board/refreshing.html?theme=light&chrome=0) |
| Board · refresh failed | [Dark](pages/board/stale.html?theme=dark&chrome=0) · [Light](pages/board/stale.html?theme=light&chrome=0) |
| Board · claim pending | [Dark](pages/board/claimed.html?theme=dark&chrome=0) · [Light](pages/board/claimed.html?theme=light&chrome=0) |
| Board · reassigned name | [Dark](pages/board/renamed.html?theme=dark&chrome=0) · [Light](pages/board/renamed.html?theme=light&chrome=0) |
| Board · missing machine | [Dark](pages/board/removed.html?theme=dark&chrome=0) · [Light](pages/board/removed.html?theme=light&chrome=0) |
| Board · accepted | [Dark](pages/board/accepted.html?theme=dark&chrome=0) · [Light](pages/board/accepted.html?theme=light&chrome=0) |
| Board · all workflows | [Dark](pages/board/workflows.html?theme=dark&chrome=0) · [Light](pages/board/workflows.html?theme=light&chrome=0) |
| Board · search by ID | [Dark](pages/board/search.html?theme=dark&chrome=0) · [Light](pages/board/search.html?theme=light&chrome=0) |
| Board · execution elsewhere | [Dark](pages/board/execution.html?theme=dark&chrome=0) · [Light](pages/board/execution.html?theme=light&chrome=0) |
| Board · no issues | [Dark](pages/board/no-issues.html?theme=dark&chrome=0) · [Light](pages/board/no-issues.html?theme=light&chrome=0) |
| Board · oldest first | [Dark](pages/board/oldest.html?theme=dark&chrome=0) · [Light](pages/board/oldest.html?theme=light&chrome=0) |
| Board · combined filters | [Dark](pages/board/combined.html?theme=dark&chrome=0) · [Light](pages/board/combined.html?theme=light&chrome=0) |
| Board · unassigned | [Dark](pages/board/any.html?theme=dark&chrome=0) · [Light](pages/board/any.html?theme=light&chrome=0) |
| Board · failed start | [Dark](pages/board/failed-start.html?theme=dark&chrome=0) · [Light](pages/board/failed-start.html?theme=light&chrome=0) |
| Board · offline target | [Dark](pages/board/pinned.html?theme=dark&chrome=0) · [Light](pages/board/pinned.html?theme=light&chrome=0) |
| Board · finished only | [Dark](pages/board/finished.html?theme=dark&chrome=0) · [Light](pages/board/finished.html?theme=light&chrome=0) |
| Board · all issues | [Dark](pages/board/issues.html?theme=dark&chrome=0) · [Light](pages/board/issues.html?theme=light&chrome=0) |
| Board · new arrivals | [Dark](pages/board/new.html?theme=dark&chrome=0) · [Light](pages/board/new.html?theme=light&chrome=0) |
| Board · release pending | [Dark](pages/board/released.html?theme=dark&chrome=0) · [Light](pages/board/released.html?theme=light&chrome=0) |
| Issue · saved to Studio | [Dark](pages/board/saved-studio.html?theme=dark&chrome=0) · [Light](pages/board/saved-studio.html?theme=light&chrome=0) |
| Issue · saved to Mini | [Dark](pages/board/saved-mini.html?theme=dark&chrome=0) · [Light](pages/board/saved-mini.html?theme=light&chrome=0) |
| Issue · saved to Air | [Dark](pages/board/saved-air.html?theme=dark&chrome=0) · [Light](pages/board/saved-air.html?theme=light&chrome=0) |
| Issue · saved to Pro | [Dark](pages/board/saved-pro.html?theme=dark&chrome=0) · [Light](pages/board/saved-pro.html?theme=light&chrome=0) |
| Released issue · current | [Dark](pages/board/issued.html?theme=dark&chrome=0) · [Light](pages/board/issued.html?theme=light&chrome=0) |
| Released issue · 24 | [Dark](pages/board/issued-24.html?theme=dark&chrome=0) · [Light](pages/board/issued-24.html?theme=light&chrome=0) |
| Released issue · 35 | [Dark](pages/board/issued-35.html?theme=dark&chrome=0) · [Light](pages/board/issued-35.html?theme=light&chrome=0) |
| Released issue · first board | [Dark](pages/board/issued-first.html?theme=dark&chrome=0) · [Light](pages/board/issued-first.html?theme=light&chrome=0) |
| Released issue · offline | [Dark](pages/board/issued-offline.html?theme=dark&chrome=0) · [Light](pages/board/issued-offline.html?theme=light&chrome=0) |
| Job opened · Board | [Dark](pages/board/job.html?theme=dark&chrome=0) · [Light](pages/board/job.html?theme=light&chrome=0) |
| Job opened · Board Mini | [Dark](pages/board/job-mini.html?theme=dark&chrome=0) · [Light](pages/board/job-mini.html?theme=light&chrome=0) |
| Job opened · Board first board | [Dark](pages/board/job-first.html?theme=dark&chrome=0) · [Light](pages/board/job-first.html?theme=light&chrome=0) |
| Job opened · Board another | [Dark](pages/board/job-another.html?theme=dark&chrome=0) · [Light](pages/board/job-another.html?theme=light&chrome=0) |
| Workflow opened · Board | [Dark](pages/board/flow.html?theme=dark&chrome=0) · [Light](pages/board/flow.html?theme=light&chrome=0) |
| Workflow opened · Board Mini | [Dark](pages/board/flow-mini.html?theme=dark&chrome=0) · [Light](pages/board/flow-mini.html?theme=light&chrome=0) |
| Workflow opened · Board Test | [Dark](pages/board/flow-test.html?theme=dark&chrome=0) · [Light](pages/board/flow-test.html?theme=light&chrome=0) |
| Workflow opened · Board replacement | [Dark](pages/board/flow-updated.html?theme=dark&chrome=0) · [Light](pages/board/flow-updated.html?theme=light&chrome=0) |
| Workflow opened · Board Report | [Dark](pages/board/flow-report.html?theme=dark&chrome=0) · [Light](pages/board/flow-report.html?theme=light&chrome=0) |
| Workflow opened · Board Pro | [Dark](pages/board/flow-pro.html?theme=dark&chrome=0) · [Light](pages/board/flow-pro.html?theme=light&chrome=0) |
| Workflow opened · Board Release | [Dark](pages/board/flow-large.html?theme=dark&chrome=0) · [Light](pages/board/flow-large.html?theme=light&chrome=0) |
| Workflow opened · Board another | [Dark](pages/board/flow-another.html?theme=dark&chrome=0) · [Light](pages/board/flow-another.html?theme=light&chrome=0) |
| Removed work · MC-07 | [Dark](pages/board/after-studio.html?theme=dark&chrome=0) · [Light](pages/board/after-studio.html?theme=light&chrome=0) |
| Removed work · MC-12 | [Dark](pages/board/after-air.html?theme=dark&chrome=0) · [Light](pages/board/after-air.html?theme=light&chrome=0) |
| Removed work · MC-18 | [Dark](pages/board/after-mini.html?theme=dark&chrome=0) · [Light](pages/board/after-mini.html?theme=light&chrome=0) |
| Removed work · MC-24 | [Dark](pages/board/after-pro.html?theme=dark&chrome=0) · [Light](pages/board/after-pro.html?theme=light&chrome=0) |
| Board · last known snapshot | [Dark](pages/board/paused.html?theme=dark&chrome=0) · [Light](pages/board/paused.html?theme=light&chrome=0) |
| Sign in | [Dark](pages/login/default.html?theme=dark&chrome=0) · [Light](pages/login/default.html?theme=light&chrome=0) |
| Checking access | [Dark](pages/login/loading.html?theme=dark&chrome=0) · [Light](pages/login/loading.html?theme=light&chrome=0) |
| Connection failed | [Dark](pages/login/error.html?theme=dark&chrome=0) · [Light](pages/login/error.html?theme=light&chrome=0) |
| Password required | [Dark](pages/login/invalid.html?theme=dark&chrome=0) · [Light](pages/login/invalid.html?theme=light&chrome=0) |
| Signing in | [Dark](pages/login/submitting.html?theme=dark&chrome=0) · [Light](pages/login/submitting.html?theme=light&chrome=0) |
| Session expired | [Dark](pages/login/expired.html?theme=dark&chrome=0) · [Light](pages/login/expired.html?theme=light&chrome=0) |
| Access denied | [Dark](pages/login/forbidden.html?theme=dark&chrome=0) · [Light](pages/login/forbidden.html?theme=light&chrome=0) |
| Invalid password | [Dark](pages/login/incorrect.html?theme=dark&chrome=0) · [Light](pages/login/incorrect.html?theme=light&chrome=0) |
| Sign-in interrupted | [Dark](pages/login/interrupted.html?theme=dark&chrome=0) · [Light](pages/login/interrupted.html?theme=light&chrome=0) |
| Too many attempts | [Dark](pages/login/limited.html?theme=dark&chrome=0) · [Light](pages/login/limited.html?theme=light&chrome=0) |
| Signed out | [Dark](pages/login/signed-out.html?theme=dark&chrome=0) · [Light](pages/login/signed-out.html?theme=light&chrome=0) |
| Signing out | [Dark](pages/login/signing-out.html?theme=dark&chrome=0) · [Light](pages/login/signing-out.html?theme=light&chrome=0) |
| Sign-out interrupted | [Dark](pages/login/logout-failed.html?theme=dark&chrome=0) · [Light](pages/login/logout-failed.html?theme=light&chrome=0) |
| Session ended on restart | [Dark](pages/login/restart.html?theme=dark&chrome=0) · [Light](pages/login/restart.html?theme=light&chrome=0) |
| Waiting for connection | [Dark](pages/login/slow.html?theme=dark&chrome=0) · [Light](pages/login/slow.html?theme=light&chrome=0) |
| Offline sign-in | [Dark](pages/login/offline.html?theme=dark&chrome=0) · [Light](pages/login/offline.html?theme=light&chrome=0) |
| Owner access required | [Dark](pages/login/machine.html?theme=dark&chrome=0) · [Light](pages/login/machine.html?theme=light&chrome=0) |
| Reconnecting session | [Dark](pages/login/reconnecting.html?theme=dark&chrome=0) · [Light](pages/login/reconnecting.html?theme=light&chrome=0) |
| Boards | [Dark](dialogs/boards/default.html?theme=dark&chrome=0) · [Light](dialogs/boards/default.html?theme=light&chrome=0) |
| Boards · creating | [Dark](dialogs/boards/busy.html?theme=dark&chrome=0) · [Light](dialogs/boards/busy.html?theme=light&chrome=0) |
| Boards · name taken | [Dark](dialogs/boards/invalid.html?theme=dark&chrome=0) · [Light](dialogs/boards/invalid.html?theme=light&chrome=0) |
| Boards · create failed | [Dark](dialogs/boards/failed.html?theme=dark&chrome=0) · [Light](dialogs/boards/failed.html?theme=light&chrome=0) |
| Boards · first board | [Dark](dialogs/boards/empty.html?theme=dark&chrome=0) · [Light](dialogs/boards/empty.html?theme=light&chrome=0) |
| Boards · long list | [Dark](dialogs/boards/scroll.html?theme=dark&chrome=0) · [Light](dialogs/boards/scroll.html?theme=light&chrome=0) |
| Boards · no matches | [Dark](dialogs/boards/no-results.html?theme=dark&chrome=0) · [Light](dialogs/boards/no-results.html?theme=light&chrome=0) |
| Boards · blank name | [Dark](dialogs/boards/blank.html?theme=dark&chrome=0) · [Light](dialogs/boards/blank.html?theme=light&chrome=0) |
| Boards · name limit | [Dark](dialogs/boards/limit.html?theme=dark&chrome=0) · [Light](dialogs/boards/limit.html?theme=light&chrome=0) |
| Boards · loading | [Dark](dialogs/boards/loading.html?theme=dark&chrome=0) · [Light](dialogs/boards/loading.html?theme=light&chrome=0) |
| Boards · list failed | [Dark](dialogs/boards/error.html?theme=dark&chrome=0) · [Light](dialogs/boards/error.html?theme=light&chrome=0) |
| Boards · search results | [Dark](dialogs/boards/filtered.html?theme=dark&chrome=0) · [Light](dialogs/boards/filtered.html?theme=light&chrome=0) |
| Boards · ready to create | [Dark](dialogs/boards/valid.html?theme=dark&chrome=0) · [Light](dialogs/boards/valid.html?theme=light&chrome=0) |
| Boards · long names | [Dark](dialogs/boards/edge.html?theme=dark&chrome=0) · [Light](dialogs/boards/edge.html?theme=light&chrome=0) |
| Boards · conflict | [Dark](dialogs/boards/conflict.html?theme=dark&chrome=0) · [Light](dialogs/boards/conflict.html?theme=light&chrome=0) |
| Boards · local owner | [Dark](dialogs/boards/local.html?theme=dark&chrome=0) · [Light](dialogs/boards/local.html?theme=light&chrome=0) |
| Boards · after creation | [Dark](dialogs/boards/selected.html?theme=dark&chrome=0) · [Light](dialogs/boards/selected.html?theme=light&chrome=0) |
| Manage machines | [Dark](dialogs/machines/default.html?theme=dark&chrome=0) · [Light](dialogs/machines/default.html?theme=light&chrome=0) |
| Machines · loading | [Dark](dialogs/machines/busy.html?theme=dark&chrome=0) · [Light](dialogs/machines/busy.html?theme=light&chrome=0) |
| Machines · access changed | [Dark](dialogs/machines/invalid.html?theme=dark&chrome=0) · [Light](dialogs/machines/invalid.html?theme=light&chrome=0) |
| Machines · lookup failed | [Dark](dialogs/machines/failed.html?theme=dark&chrome=0) · [Light](dialogs/machines/failed.html?theme=light&chrome=0) |
| Machines · no pairings | [Dark](dialogs/machines/empty.html?theme=dark&chrome=0) · [Light](dialogs/machines/empty.html?theme=light&chrome=0) |
| Machines · many machines | [Dark](dialogs/machines/scroll.html?theme=dark&chrome=0) · [Light](dialogs/machines/scroll.html?theme=light&chrome=0) |
| First machine | [Dark](dialogs/machines/first.html?theme=dark&chrome=0) · [Light](dialogs/machines/first.html?theme=light&chrome=0) |
| First paired machine | [Dark](dialogs/machines/paired.html?theme=dark&chrome=0) · [Light](dialogs/machines/paired.html?theme=light&chrome=0) |
| Machines · same name | [Dark](dialogs/machines/duplicates.html?theme=dark&chrome=0) · [Light](dialogs/machines/duplicates.html?theme=light&chrome=0) |
| Machines · renamed | [Dark](dialogs/machines/renamed.html?theme=dark&chrome=0) · [Light](dialogs/machines/renamed.html?theme=light&chrome=0) |
| Machines · stable ID search | [Dark](dialogs/machines/search.html?theme=dark&chrome=0) · [Light](dialogs/machines/search.html?theme=light&chrome=0) |
| Machines · no matches | [Dark](dialogs/machines/no-match.html?theme=dark&chrome=0) · [Light](dialogs/machines/no-match.html?theme=light&chrome=0) |
| Machines · check needed | [Dark](dialogs/machines/attention.html?theme=dark&chrome=0) · [Light](dialogs/machines/attention.html?theme=light&chrome=0) |
| Machines · holding claims | [Dark](dialogs/machines/claiming.html?theme=dark&chrome=0) · [Light](dialogs/machines/claiming.html?theme=light&chrome=0) |
| Machines · offline | [Dark](dialogs/machines/offline.html?theme=dark&chrome=0) · [Light](dialogs/machines/offline.html?theme=light&chrome=0) |
| Machines · available | [Dark](dialogs/machines/available.html?theme=dark&chrome=0) · [Light](dialogs/machines/available.html?theme=light&chrome=0) |
| Machines · workflow providers | [Dark](dialogs/machines/workflows.html?theme=dark&chrome=0) · [Light](dialogs/machines/workflows.html?theme=light&chrome=0) |
| Machines · prompts disabled | [Dark](dialogs/machines/disabled.html?theme=dark&chrome=0) · [Light](dialogs/machines/disabled.html?theme=light&chrome=0) |
| Machines · refresh failed | [Dark](dialogs/machines/stale.html?theme=dark&chrome=0) · [Light](dialogs/machines/stale.html?theme=light&chrome=0) |
| Machines · refreshing | [Dark](dialogs/machines/refreshing.html?theme=dark&chrome=0) · [Light](dialogs/machines/refreshing.html?theme=light&chrome=0) |
| Machines · disconnected | [Dark](dialogs/machines/disconnected.html?theme=dark&chrome=0) · [Light](dialogs/machines/disconnected.html?theme=light&chrome=0) |
| Machines · local owner | [Dark](dialogs/machines/local.html?theme=dark&chrome=0) · [Light](dialogs/machines/local.html?theme=light&chrome=0) |
| Machines · long names | [Dark](dialogs/machines/names.html?theme=dark&chrome=0) · [Light](dialogs/machines/names.html?theme=light&chrome=0) |
| Machines · reported peers | [Dark](dialogs/machines/peers.html?theme=dark&chrome=0) · [Light](dialogs/machines/peers.html?theme=light&chrome=0) |
| Machines · retained claim | [Dark](dialogs/machines/claims.html?theme=dark&chrome=0) · [Light](dialogs/machines/claims.html?theme=light&chrome=0) |
| Installations · after enrollment | [Dark](dialogs/machines/enrolled.html?theme=dark&chrome=0) · [Light](dialogs/machines/enrolled.html?theme=light&chrome=0) |
| Installations · waiting for connector | [Dark](dialogs/machines/waiting.html?theme=dark&chrome=0) · [Light](dialogs/machines/waiting.html?theme=light&chrome=0) |
| Installations · name reused | [Dark](dialogs/machines/duplicate-pair.html?theme=dark&chrome=0) · [Light](dialogs/machines/duplicate-pair.html?theme=light&chrome=0) |
| Installations · Studio removed | [Dark](dialogs/machines/removed.html?theme=dark&chrome=0) · [Light](dialogs/machines/removed.html?theme=light&chrome=0) |
| Installations · Air removed | [Dark](dialogs/machines/removed-air.html?theme=dark&chrome=0) · [Light](dialogs/machines/removed-air.html?theme=light&chrome=0) |
| Installations · Mini removed | [Dark](dialogs/machines/removed-mini.html?theme=dark&chrome=0) · [Light](dialogs/machines/removed-mini.html?theme=light&chrome=0) |
| Installations · Pro removed | [Dark](dialogs/machines/removed-pro.html?theme=dark&chrome=0) · [Light](dialogs/machines/removed-pro.html?theme=light&chrome=0) |
| Installations · Cedar removed | [Dark](dialogs/machines/removed-cedar.html?theme=dark&chrome=0) · [Light](dialogs/machines/removed-cedar.html?theme=light&chrome=0) |
| Installations · last pairing removed | [Dark](dialogs/machines/last-removed.html?theme=dark&chrome=0) · [Light](dialogs/machines/last-removed.html?theme=light&chrome=0) |
| Installations · revocation not applied | [Dark](dialogs/machines/denied.html?theme=dark&chrome=0) · [Light](dialogs/machines/denied.html?theme=light&chrome=0) |
| Installations · two additions | [Dark](dialogs/machines/second.html?theme=dark&chrome=0) · [Light](dialogs/machines/second.html?theme=light&chrome=0) |
| Machine details | [Dark](dialogs/machine/default.html?theme=dark&chrome=0) · [Light](dialogs/machine/default.html?theme=light&chrome=0) |
| Machine · reading | [Dark](dialogs/machine/busy.html?theme=dark&chrome=0) · [Light](dialogs/machine/busy.html?theme=light&chrome=0) |
| Machine · unavailable | [Dark](dialogs/machine/failed.html?theme=dark&chrome=0) · [Light](dialogs/machine/failed.html?theme=light&chrome=0) |
| Machine · Mini offline | [Dark](dialogs/machine/offline.html?theme=dark&chrome=0) · [Light](dialogs/machine/offline.html?theme=light&chrome=0) |
| Machine · Pro API down | [Dark](dialogs/machine/unreachable.html?theme=dark&chrome=0) · [Light](dialogs/machine/unreachable.html?theme=light&chrome=0) |
| Machine · Air | [Dark](dialogs/machine/air.html?theme=dark&chrome=0) · [Light](dialogs/machine/air.html?theme=light&chrome=0) |
| Machine · unknown API | [Dark](dialogs/machine/unknown.html?theme=dark&chrome=0) · [Light](dialogs/machine/unknown.html?theme=light&chrome=0) |
| Machine · sixty seconds | [Dark](dialogs/machine/boundary.html?theme=dark&chrome=0) · [Light](dialogs/machine/boundary.html?theme=light&chrome=0) |
| Machine · expired | [Dark](dialogs/machine/expired.html?theme=dark&chrome=0) · [Light](dialogs/machine/expired.html?theme=light&chrome=0) |
| Machine · first report pending | [Dark](dialogs/machine/new.html?theme=dark&chrome=0) · [Light](dialogs/machine/new.html?theme=light&chrome=0) |
| Machine · workflow only | [Dark](dialogs/machine/workflow-only.html?theme=dark&chrome=0) · [Light](dialogs/machine/workflow-only.html?theme=light&chrome=0) |
| Machine · no permissions | [Dark](dialogs/machine/no-work.html?theme=dark&chrome=0) · [Light](dialogs/machine/no-work.html?theme=light&chrome=0) |
| Machine · prompts only | [Dark](dialogs/machine/prompt-only.html?theme=dark&chrome=0) · [Light](dialogs/machine/prompt-only.html?theme=light&chrome=0) |
| Machine · waiting work | [Dark](dialogs/machine/pinned.html?theme=dark&chrome=0) · [Light](dialogs/machine/pinned.html?theme=light&chrome=0) |
| Machine · retained claim | [Dark](dialogs/machine/retained.html?theme=dark&chrome=0) · [Light](dialogs/machine/retained.html?theme=light&chrome=0) |
| Machine · multiple claims | [Dark](dialogs/machine/multiple.html?theme=dark&chrome=0) · [Light](dialogs/machine/multiple.html?theme=light&chrome=0) |
| Machine · same name | [Dark](dialogs/machine/same-name.html?theme=dark&chrome=0) · [Light](dialogs/machine/same-name.html?theme=light&chrome=0) |
| Machine · renamed | [Dark](dialogs/machine/renamed.html?theme=dark&chrome=0) · [Light](dialogs/machine/renamed.html?theme=light&chrome=0) |
| Machine · long name | [Dark](dialogs/machine/name.html?theme=dark&chrome=0) · [Light](dialogs/machine/name.html?theme=light&chrome=0) |
| Machine · discovery unavailable | [Dark](dialogs/machine/discovery-missing.html?theme=dark&chrome=0) · [Light](dialogs/machine/discovery-missing.html?theme=light&chrome=0) |
| Machine · no peers | [Dark](dialogs/machine/discovery-empty.html?theme=dark&chrome=0) · [Light](dialogs/machine/discovery-empty.html?theme=light&chrome=0) |
| Machine · peer list | [Dark](dialogs/machine/peer-list.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-list.html?theme=light&chrome=0) |
| Machine · offline peers | [Dark](dialogs/machine/peer-offline.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-offline.html?theme=light&chrome=0) |
| Machine · paused peers | [Dark](dialogs/machine/peer-paused.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-paused.html?theme=light&chrome=0) |
| Machine · no free slots | [Dark](dialogs/machine/peer-full.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-full.html?theme=light&chrome=0) |
| Machine · uncertain contacts | [Dark](dialogs/machine/peer-suspect.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-suspect.html?theme=light&chrome=0) |
| Machine · incompatible peers | [Dark](dialogs/machine/peer-incompatible.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-incompatible.html?theme=light&chrome=0) |
| Machine · unreachable nodes | [Dark](dialogs/machine/peer-unreachable.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-unreachable.html?theme=light&chrome=0) |
| Machine · peer identities | [Dark](dialogs/machine/peer-duplicates.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-duplicates.html?theme=light&chrome=0) |
| Machine · long node name | [Dark](dialogs/machine/peer-long.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-long.html?theme=light&chrome=0) |
| Machine · usage unknown | [Dark](dialogs/machine/peer-cpu.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-cpu.html?theme=light&chrome=0) |
| Machine · second source | [Dark](dialogs/machine/peer-second.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-second.html?theme=light&chrome=0) |
| Machine · many peers | [Dark](dialogs/machine/peer-many.html?theme=dark&chrome=0) · [Light](dialogs/machine/peer-many.html?theme=light&chrome=0) |
| Machine · historical claims | [Dark](dialogs/machine/review.html?theme=dark&chrome=0) · [Light](dialogs/machine/review.html?theme=light&chrome=0) |
| Machine · no longer paired | [Dark](dialogs/machine/removed.html?theme=dark&chrome=0) · [Light](dialogs/machine/removed.html?theme=light&chrome=0) |
| Machine · blocked claim | [Dark](dialogs/machine/blocked.html?theme=dark&chrome=0) · [Light](dialogs/machine/blocked.html?theme=light&chrome=0) |
| Machine · first pairing | [Dark](dialogs/machine/first.html?theme=dark&chrome=0) · [Light](dialogs/machine/first.html?theme=light&chrome=0) |
| Pair machine | [Dark](dialogs/pair/default.html?theme=dark&chrome=0) · [Light](dialogs/pair/default.html?theme=light&chrome=0) |
| Pairing · creating | [Dark](dialogs/pair/busy.html?theme=dark&chrome=0) · [Light](dialogs/pair/busy.html?theme=light&chrome=0) |
| Pairing · generation failed | [Dark](dialogs/pair/failed.html?theme=dark&chrome=0) · [Light](dialogs/pair/failed.html?theme=light&chrome=0) |
| Pairing · expired | [Dark](dialogs/pair/expired.html?theme=dark&chrome=0) · [Light](dialogs/pair/expired.html?theme=light&chrome=0) |
| Pairing · identity confirmed | [Dark](dialogs/pair/success.html?theme=dark&chrome=0) · [Light](dialogs/pair/success.html?theme=light&chrome=0) |
| Pairing · rejected | [Dark](dialogs/pair/invalid.html?theme=dark&chrome=0) · [Light](dialogs/pair/invalid.html?theme=light&chrome=0) |
| First pairing | [Dark](dialogs/pair/first.html?theme=dark&chrome=0) · [Light](dialogs/pair/first.html?theme=light&chrome=0) |
| Pairing · revealed | [Dark](dialogs/pair/visible.html?theme=dark&chrome=0) · [Light](dialogs/pair/visible.html?theme=light&chrome=0) |
| Pairing · copied | [Dark](dialogs/pair/copied.html?theme=dark&chrome=0) · [Light](dialogs/pair/copied.html?theme=light&chrome=0) |
| Pairing · manual selection | [Dark](dialogs/pair/manual.html?theme=dark&chrome=0) · [Light](dialogs/pair/manual.html?theme=light&chrome=0) |
| Pairing · check replacement | [Dark](dialogs/pair/replacement.html?theme=dark&chrome=0) · [Light](dialogs/pair/replacement.html?theme=light&chrome=0) |
| Pairing · new code | [Dark](dialogs/pair/replaced.html?theme=dark&chrome=0) · [Light](dialogs/pair/replaced.html?theme=light&chrome=0) |
| Pairing · replacement uncertain | [Dark](dialogs/pair/replace-failed.html?theme=dark&chrome=0) · [Light](dialogs/pair/replace-failed.html?theme=light&chrome=0) |
| Pairing · no enrollment yet | [Dark](dialogs/pair/waiting.html?theme=dark&chrome=0) · [Light](dialogs/pair/waiting.html?theme=light&chrome=0) |
| Pairing · checking list | [Dark](dialogs/pair/checking.html?theme=dark&chrome=0) · [Light](dialogs/pair/checking.html?theme=light&chrome=0) |
| Pairing · lookup failed | [Dark](dialogs/pair/check-failed.html?theme=dark&chrome=0) · [Light](dialogs/pair/check-failed.html?theme=light&chrome=0) |
| Pairing · redeemed | [Dark](dialogs/pair/used.html?theme=dark&chrome=0) · [Light](dialogs/pair/used.html?theme=light&chrome=0) |
| Pairing · already used | [Dark](dialogs/pair/consumed.html?theme=dark&chrome=0) · [Light](dialogs/pair/consumed.html?theme=light&chrome=0) |
| Pairing · last minute | [Dark](dialogs/pair/near.html?theme=dark&chrome=0) · [Light](dialogs/pair/near.html?theme=light&chrome=0) |
| Pairing · connector setup | [Dark](dialogs/pair/setup.html?theme=dark&chrome=0) · [Light](dialogs/pair/setup.html?theme=light&chrome=0) |
| Pairing · board inaccessible | [Dark](dialogs/pair/blocked.html?theme=dark&chrome=0) · [Light](dialogs/pair/blocked.html?theme=light&chrome=0) |
| Pairing · first report pending | [Dark](dialogs/pair/new.html?theme=dark&chrome=0) · [Light](dialogs/pair/new.html?theme=light&chrome=0) |
| Pairing · matching name | [Dark](dialogs/pair/same-name.html?theme=dark&chrome=0) · [Light](dialogs/pair/same-name.html?theme=light&chrome=0) |
| Pairing · lost connection | [Dark](dialogs/pair/offline.html?theme=dark&chrome=0) · [Light](dialogs/pair/offline.html?theme=light&chrome=0) |
| Pairing · second installation | [Dark](dialogs/pair/another.html?theme=dark&chrome=0) · [Light](dialogs/pair/another.html?theme=light&chrome=0) |
| Pairing · local owner | [Dark](dialogs/pair/local.html?theme=dark&chrome=0) · [Light](dialogs/pair/local.html?theme=light&chrome=0) |
| Pairing · private handoff | [Dark](dialogs/pair/private.html?theme=dark&chrome=0) · [Light](dialogs/pair/private.html?theme=light&chrome=0) |
| Pairing · first installation pending | [Dark](dialogs/pair/first-waiting.html?theme=dark&chrome=0) · [Light](dialogs/pair/first-waiting.html?theme=light&chrome=0) |
| Pairing · first installation confirmed | [Dark](dialogs/pair/first-success.html?theme=dark&chrome=0) · [Light](dialogs/pair/first-success.html?theme=light&chrome=0) |
| Revoke access | [Dark](dialogs/remove/default.html?theme=dark&chrome=0) · [Light](dialogs/remove/default.html?theme=light&chrome=0) |
| Revocation · revoking | [Dark](dialogs/remove/busy.html?theme=dark&chrome=0) · [Light](dialogs/remove/busy.html?theme=light&chrome=0) |
| Revocation · already removed | [Dark](dialogs/remove/invalid.html?theme=dark&chrome=0) · [Light](dialogs/remove/invalid.html?theme=light&chrome=0) |
| Revocation · refused | [Dark](dialogs/remove/failed.html?theme=dark&chrome=0) · [Light](dialogs/remove/failed.html?theme=light&chrome=0) |
| Revocation · confirm effects | [Dark](dialogs/remove/confirm.html?theme=dark&chrome=0) · [Light](dialogs/remove/confirm.html?theme=light&chrome=0) |
| Revocation · Air | [Dark](dialogs/remove/air.html?theme=dark&chrome=0) · [Light](dialogs/remove/air.html?theme=light&chrome=0) |
| Revocation · Mini | [Dark](dialogs/remove/mini.html?theme=dark&chrome=0) · [Light](dialogs/remove/mini.html?theme=light&chrome=0) |
| Revocation · Pro | [Dark](dialogs/remove/pro.html?theme=dark&chrome=0) · [Light](dialogs/remove/pro.html?theme=light&chrome=0) |
| Revocation · Cedar | [Dark](dialogs/remove/cedar.html?theme=dark&chrome=0) · [Light](dialogs/remove/cedar.html?theme=light&chrome=0) |
| Revocation · last pairing | [Dark](dialogs/remove/first.html?theme=dark&chrome=0) · [Light](dialogs/remove/first.html?theme=light&chrome=0) |
| Revocation · same display name | [Dark](dialogs/remove/duplicate.html?theme=dark&chrome=0) · [Light](dialogs/remove/duplicate.html?theme=light&chrome=0) |
| Revocation · renamed | [Dark](dialogs/remove/renamed.html?theme=dark&chrome=0) · [Light](dialogs/remove/renamed.html?theme=light&chrome=0) |
| Revocation · different installation | [Dark](dialogs/remove/replaced.html?theme=dark&chrome=0) · [Light](dialogs/remove/replaced.html?theme=light&chrome=0) |
| Revocation · access revoked | [Dark](dialogs/remove/success.html?theme=dark&chrome=0) · [Light](dialogs/remove/success.html?theme=light&chrome=0) |
| Revocation · result unknown | [Dark](dialogs/remove/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/remove/uncertain.html?theme=light&chrome=0) |
| Revocation · disconnected | [Dark](dialogs/remove/blocked.html?theme=dark&chrome=0) · [Light](dialogs/remove/blocked.html?theme=light&chrome=0) |
| Revocation · no active work | [Dark](dialogs/remove/idle.html?theme=dark&chrome=0) · [Light](dialogs/remove/idle.html?theme=light&chrome=0) |
| Revocation · open claims | [Dark](dialogs/remove/retained.html?theme=dark&chrome=0) · [Light](dialogs/remove/retained.html?theme=light&chrome=0) |
| Revocation · backlog assignment | [Dark](dialogs/remove/backlog.html?theme=dark&chrome=0) · [Light](dialogs/remove/backlog.html?theme=light&chrome=0) |
| Revocation · queued work | [Dark](dialogs/remove/claim.html?theme=dark&chrome=0) · [Light](dialogs/remove/claim.html?theme=light&chrome=0) |
| Revocation · subsequent attempt | [Dark](dialogs/remove/removed.html?theme=dark&chrome=0) · [Light](dialogs/remove/removed.html?theme=light&chrome=0) |
| Revocation · long name | [Dark](dialogs/remove/long.html?theme=dark&chrome=0) · [Light](dialogs/remove/long.html?theme=light&chrome=0) |
| New issue | [Dark](dialogs/issue/default.html?theme=dark&chrome=0) · [Light](dialogs/issue/default.html?theme=light&chrome=0) |
| Issue · saving | [Dark](dialogs/issue/busy.html?theme=dark&chrome=0) · [Light](dialogs/issue/busy.html?theme=light&chrome=0) |
| Invalid issue | [Dark](dialogs/issue/invalid.html?theme=dark&chrome=0) · [Light](dialogs/issue/invalid.html?theme=light&chrome=0) |
| Issue · save failed | [Dark](dialogs/issue/failed.html?theme=dark&chrome=0) · [Light](dialogs/issue/failed.html?theme=light&chrome=0) |
| Issue · saved | [Dark](dialogs/issue/success.html?theme=dark&chrome=0) · [Light](dialogs/issue/success.html?theme=light&chrome=0) |
| First issue | [Dark](dialogs/issue/first.html?theme=dark&chrome=0) · [Light](dialogs/issue/first.html?theme=light&chrome=0) |
| Issue · missing title | [Dark](dialogs/issue/missing-title.html?theme=dark&chrome=0) · [Light](dialogs/issue/missing-title.html?theme=light&chrome=0) |
| Issue · missing description | [Dark](dialogs/issue/missing-description.html?theme=dark&chrome=0) · [Light](dialogs/issue/missing-description.html?theme=light&chrome=0) |
| Issue · blank description | [Dark](dialogs/issue/blank-description.html?theme=dark&chrome=0) · [Light](dialogs/issue/blank-description.html?theme=light&chrome=0) |
| Issue · blank title | [Dark](dialogs/issue/blank-title.html?theme=dark&chrome=0) · [Light](dialogs/issue/blank-title.html?theme=light&chrome=0) |
| Issue · ready | [Dark](dialogs/issue/valid.html?theme=dark&chrome=0) · [Light](dialogs/issue/valid.html?theme=light&chrome=0) |
| Issue · preview | [Dark](dialogs/issue/preview.html?theme=dark&chrome=0) · [Light](dialogs/issue/preview.html?theme=light&chrome=0) |
| Issue · multiline | [Dark](dialogs/issue/multiline.html?theme=dark&chrome=0) · [Light](dialogs/issue/multiline.html?theme=light&chrome=0) |
| Issue · long title | [Dark](dialogs/issue/long.html?theme=dark&chrome=0) · [Light](dialogs/issue/long.html?theme=light&chrome=0) |
| Issue · translated | [Dark](dialogs/issue/translated.html?theme=dark&chrome=0) · [Light](dialogs/issue/translated.html?theme=light&chrome=0) |
| Issue · trimmed title | [Dark](dialogs/issue/trimmed.html?theme=dark&chrome=0) · [Light](dialogs/issue/trimmed.html?theme=light&chrome=0) |
| Issue · assignment | [Dark](dialogs/issue/pinned.html?theme=dark&chrome=0) · [Light](dialogs/issue/pinned.html?theme=light&chrome=0) |
| Issue · offline target | [Dark](dialogs/issue/offline.html?theme=dark&chrome=0) · [Light](dialogs/issue/offline.html?theme=light&chrome=0) |
| Issue · unavailable API | [Dark](dialogs/issue/unreachable.html?theme=dark&chrome=0) · [Light](dialogs/issue/unreachable.html?theme=light&chrome=0) |
| Issue · assignment removed | [Dark](dialogs/issue/removed.html?theme=dark&chrome=0) · [Light](dialogs/issue/removed.html?theme=light&chrome=0) |
| Issue · permission changed | [Dark](dialogs/issue/permission.html?theme=dark&chrome=0) · [Light](dialogs/issue/permission.html?theme=light&chrome=0) |
| Issue · disconnected | [Dark](dialogs/issue/disconnected.html?theme=dark&chrome=0) · [Light](dialogs/issue/disconnected.html?theme=light&chrome=0) |
| Issue · save uncertain | [Dark](dialogs/issue/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/issue/uncertain.html?theme=light&chrome=0) |
| Issue · discard check | [Dark](dialogs/issue/discard.html?theme=dark&chrome=0) · [Light](dialogs/issue/discard.html?theme=light&chrome=0) |
| Issue · no prompt targets | [Dark](dialogs/issue/none.html?theme=dark&chrome=0) · [Light](dialogs/issue/none.html?theme=light&chrome=0) |
| Issue · no description yet | [Dark](dialogs/issue/incomplete.html?theme=dark&chrome=0) · [Light](dialogs/issue/incomplete.html?theme=light&chrome=0) |
| Issue · duplicate title | [Dark](dialogs/issue/duplicate.html?theme=dark&chrome=0) · [Light](dialogs/issue/duplicate.html?theme=light&chrome=0) |
| Issue · local owner | [Dark](dialogs/issue/local.html?theme=dark&chrome=0) · [Light](dialogs/issue/local.html?theme=light&chrome=0) |
| Issue · retained draft | [Dark](dialogs/issue/restored.html?theme=dark&chrome=0) · [Light](dialogs/issue/restored.html?theme=light&chrome=0) |
| Issue · matched draft | [Dark](dialogs/issue/matched.html?theme=dark&chrome=0) · [Light](dialogs/issue/matched.html?theme=light&chrome=0) |
| Issue · no match | [Dark](dialogs/issue/unmatched.html?theme=dark&chrome=0) · [Light](dialogs/issue/unmatched.html?theme=light&chrome=0) |
| New job | [Dark](dialogs/job/default.html?theme=dark&chrome=0) · [Light](dialogs/job/default.html?theme=light&chrome=0) |
| Job · sending | [Dark](dialogs/job/busy.html?theme=dark&chrome=0) · [Light](dialogs/job/busy.html?theme=light&chrome=0) |
| Job · blank prompt | [Dark](dialogs/job/invalid.html?theme=dark&chrome=0) · [Light](dialogs/job/invalid.html?theme=light&chrome=0) |
| Job · failed | [Dark](dialogs/job/failed.html?theme=dark&chrome=0) · [Light](dialogs/job/failed.html?theme=light&chrome=0) |
| Job · offline pin | [Dark](dialogs/job/offline-target.html?theme=dark&chrome=0) · [Light](dialogs/job/offline-target.html?theme=light&chrome=0) |
| Job · response lost | [Dark](dialogs/job/lost-response.html?theme=dark&chrome=0) · [Light](dialogs/job/lost-response.html?theme=light&chrome=0) |
| Job · conflicting retry | [Dark](dialogs/job/conflict.html?theme=dark&chrome=0) · [Light](dialogs/job/conflict.html?theme=light&chrome=0) |
| First job | [Dark](dialogs/job/first.html?theme=dark&chrome=0) · [Light](dialogs/job/first.html?theme=light&chrome=0) |
| Job · ready to run | [Dark](dialogs/job/valid.html?theme=dark&chrome=0) · [Light](dialogs/job/valid.html?theme=light&chrome=0) |
| Job · review prompt | [Dark](dialogs/job/preview.html?theme=dark&chrome=0) · [Light](dialogs/job/preview.html?theme=light&chrome=0) |
| Job · multiline | [Dark](dialogs/job/multiline.html?theme=dark&chrome=0) · [Light](dialogs/job/multiline.html?theme=light&chrome=0) |
| Job · first line | [Dark](dialogs/job/first-line.html?theme=dark&chrome=0) · [Light](dialogs/job/first-line.html?theme=light&chrome=0) |
| Job · long prompt | [Dark](dialogs/job/long.html?theme=dark&chrome=0) · [Light](dialogs/job/long.html?theme=light&chrome=0) |
| Job · translated | [Dark](dialogs/job/translated.html?theme=dark&chrome=0) · [Light](dialogs/job/translated.html?theme=light&chrome=0) |
| Job · pinned | [Dark](dialogs/job/pinned.html?theme=dark&chrome=0) · [Light](dialogs/job/pinned.html?theme=light&chrome=0) |
| Job · API unavailable | [Dark](dialogs/job/api.html?theme=dark&chrome=0) · [Light](dialogs/job/api.html?theme=light&chrome=0) |
| Job · no prompt permission | [Dark](dialogs/job/permission.html?theme=dark&chrome=0) · [Light](dialogs/job/permission.html?theme=light&chrome=0) |
| Job · removed machine | [Dark](dialogs/job/removed.html?theme=dark&chrome=0) · [Light](dialogs/job/removed.html?theme=light&chrome=0) |
| Job · foreign assignment | [Dark](dialogs/job/foreign.html?theme=dark&chrome=0) · [Light](dialogs/job/foreign.html?theme=light&chrome=0) |
| Job · all offline | [Dark](dialogs/job/offline.html?theme=dark&chrome=0) · [Light](dialogs/job/offline.html?theme=light&chrome=0) |
| Job · waiting for permission | [Dark](dialogs/job/no-prompts.html?theme=dark&chrome=0) · [Light](dialogs/job/no-prompts.html?theme=light&chrome=0) |
| Job · share requested | [Dark](dialogs/job/shared.html?theme=dark&chrome=0) · [Light](dialogs/job/shared.html?theme=light&chrome=0) |
| Job · policy reminder | [Dark](dialogs/job/policy.html?theme=dark&chrome=0) · [Light](dialogs/job/policy.html?theme=light&chrome=0) |
| Job · connection lost | [Dark](dialogs/job/disconnected.html?theme=dark&chrome=0) · [Light](dialogs/job/disconnected.html?theme=light&chrome=0) |
| Job · reconnected | [Dark](dialogs/job/restored.html?theme=dark&chrome=0) · [Light](dialogs/job/restored.html?theme=light&chrome=0) |
| Job · changing prompt | [Dark](dialogs/job/edited.html?theme=dark&chrome=0) · [Light](dialogs/job/edited.html?theme=light&chrome=0) |
| Job · changing assignment | [Dark](dialogs/job/moved.html?theme=dark&chrome=0) · [Light](dialogs/job/moved.html?theme=light&chrome=0) |
| Job · changing sharing | [Dark](dialogs/job/sharing.html?theme=dark&chrome=0) · [Light](dialogs/job/sharing.html?theme=light&chrome=0) |
| Job · retry ready | [Dark](dialogs/job/retry.html?theme=dark&chrome=0) · [Light](dialogs/job/retry.html?theme=light&chrome=0) |
| Job · retrying | [Dark](dialogs/job/retrying.html?theme=dark&chrome=0) · [Light](dialogs/job/retrying.html?theme=light&chrome=0) |
| Job · inspection required | [Dark](dialogs/job/inspect.html?theme=dark&chrome=0) · [Light](dialogs/job/inspect.html?theme=light&chrome=0) |
| Job · cancel check | [Dark](dialogs/job/discard.html?theme=dark&chrome=0) · [Light](dialogs/job/discard.html?theme=light&chrome=0) |
| Job · local owner | [Dark](dialogs/job/local.html?theme=dark&chrome=0) · [Light](dialogs/job/local.html?theme=light&chrome=0) |
| Job · named target changed | [Dark](dialogs/job/renamed.html?theme=dark&chrome=0) · [Light](dialogs/job/renamed.html?theme=light&chrome=0) |
| Job · private mode | [Dark](dialogs/job/private.html?theme=dark&chrome=0) · [Light](dialogs/job/private.html?theme=light&chrome=0) |
| Job · submitting offline | [Dark](dialogs/job/sending-offline.html?theme=dark&chrome=0) · [Light](dialogs/job/sending-offline.html?theme=light&chrome=0) |
| Job · pending refresh | [Dark](dialogs/job/refreshing.html?theme=dark&chrome=0) · [Light](dialogs/job/refreshing.html?theme=light&chrome=0) |
| Job · submitted elsewhere | [Dark](dialogs/job/submitted.html?theme=dark&chrome=0) · [Light](dialogs/job/submitted.html?theme=light&chrome=0) |
| Job · verify duplicate | [Dark](dialogs/job/duplicate.html?theme=dark&chrome=0) · [Light](dialogs/job/duplicate.html?theme=light&chrome=0) |
| Job · another request | [Dark](dialogs/job/another.html?theme=dark&chrome=0) · [Light](dialogs/job/another.html?theme=light&chrome=0) |
| Command | [Dark](dialogs/workflow/default.html?theme=dark&chrome=0) · [Light](dialogs/workflow/default.html?theme=light&chrome=0) |
| Workflow · sending | [Dark](dialogs/workflow/busy.html?theme=dark&chrome=0) · [Light](dialogs/workflow/busy.html?theme=light&chrome=0) |
| Workflow · missing repository | [Dark](dialogs/workflow/invalid.html?theme=dark&chrome=0) · [Light](dialogs/workflow/invalid.html?theme=light&chrome=0) |
| Workflow · not saved | [Dark](dialogs/workflow/failed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/failed.html?theme=light&chrome=0) |
| Offline target | [Dark](dialogs/workflow/offline-target.html?theme=dark&chrome=0) · [Light](dialogs/workflow/offline-target.html?theme=light&chrome=0) |
| Version changed | [Dark](dialogs/workflow/version-changed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/version-changed.html?theme=light&chrome=0) |
| Lost response | [Dark](dialogs/workflow/lost-response.html?theme=dark&chrome=0) · [Light](dialogs/workflow/lost-response.html?theme=light&chrome=0) |
| Conflicting retry | [Dark](dialogs/workflow/conflict.html?theme=dark&chrome=0) · [Light](dialogs/workflow/conflict.html?theme=light&chrome=0) |
| No workflows yet | [Dark](dialogs/workflow/empty.html?theme=dark&chrome=0) · [Light](dialogs/workflow/empty.html?theme=light&chrome=0) |
| Workflow · many inputs | [Dark](dialogs/workflow/scroll.html?theme=dark&chrome=0) · [Light](dialogs/workflow/scroll.html?theme=light&chrome=0) |
| Workflow · ready | [Dark](dialogs/workflow/ready.html?theme=dark&chrome=0) · [Light](dialogs/workflow/ready.html?theme=light&chrome=0) |
| Workflow · multiple required fields | [Dark](dialogs/workflow/test.html?theme=dark&chrome=0) · [Light](dialogs/workflow/test.html?theme=light&chrome=0) |
| Workflow · blank suite | [Dark](dialogs/workflow/whitespace.html?theme=dark&chrome=0) · [Light](dialogs/workflow/whitespace.html?theme=light&chrome=0) |
| Workflow · no inputs | [Dark](dialogs/workflow/report.html?theme=dark&chrome=0) · [Light](dialogs/workflow/report.html?theme=light&chrome=0) |
| Workflow · fixed target | [Dark](dialogs/workflow/pin.html?theme=dark&chrome=0) · [Light](dialogs/workflow/pin.html?theme=light&chrome=0) |
| Workflow · API unavailable | [Dark](dialogs/workflow/unavailable.html?theme=dark&chrome=0) · [Light](dialogs/workflow/unavailable.html?theme=light&chrome=0) |
| Workflow · workflows only | [Dark](dialogs/workflow/denied.html?theme=dark&chrome=0) · [Light](dialogs/workflow/denied.html?theme=light&chrome=0) |
| Workflow · removed machine | [Dark](dialogs/workflow/removed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/removed.html?theme=light&chrome=0) |
| Workflow · mismatched target | [Dark](dialogs/workflow/mismatch.html?theme=dark&chrome=0) · [Light](dialogs/workflow/mismatch.html?theme=light&chrome=0) |
| Workflow · renamed target | [Dark](dialogs/workflow/renamed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/renamed.html?theme=light&chrome=0) |
| Workflow · nothing approved | [Dark](dialogs/workflow/permissions.html?theme=dark&chrome=0) · [Light](dialogs/workflow/permissions.html?theme=light&chrome=0) |
| Workflow · incompatible inputs | [Dark](dialogs/workflow/different.html?theme=dark&chrome=0) · [Light](dialogs/workflow/different.html?theme=light&chrome=0) |
| Workflow · prompts only | [Dark](dialogs/workflow/pin-prompt.html?theme=dark&chrome=0) · [Light](dialogs/workflow/pin-prompt.html?theme=light&chrome=0) |
| Workflow · no available matches | [Dark](dialogs/workflow/offline.html?theme=dark&chrome=0) · [Light](dialogs/workflow/offline.html?theme=light&chrome=0) |
| Workflow · matching machines | [Dark](dialogs/workflow/eligible.html?theme=dark&chrome=0) · [Light](dialogs/workflow/eligible.html?theme=light&chrome=0) |
| Workflow · retry ready | [Dark](dialogs/workflow/retry.html?theme=dark&chrome=0) · [Light](dialogs/workflow/retry.html?theme=light&chrome=0) |
| Workflow · changed inputs | [Dark](dialogs/workflow/edited.html?theme=dark&chrome=0) · [Light](dialogs/workflow/edited.html?theme=light&chrome=0) |
| Workflow · changed sharing | [Dark](dialogs/workflow/retry-share.html?theme=dark&chrome=0) · [Light](dialogs/workflow/retry-share.html?theme=light&chrome=0) |
| Workflow · changed version | [Dark](dialogs/workflow/retry-version.html?theme=dark&chrome=0) · [Light](dialogs/workflow/retry-version.html?theme=light&chrome=0) |
| Workflow · changed pin | [Dark](dialogs/workflow/retry-pin.html?theme=dark&chrome=0) · [Light](dialogs/workflow/retry-pin.html?theme=light&chrome=0) |
| Workflow · recovering | [Dark](dialogs/workflow/retrying.html?theme=dark&chrome=0) · [Light](dialogs/workflow/retrying.html?theme=light&chrome=0) |
| Workflow · refreshing catalog | [Dark](dialogs/workflow/refresh.html?theme=dark&chrome=0) · [Light](dialogs/workflow/refresh.html?theme=light&chrome=0) |
| Workflow · catalog unavailable | [Dark](dialogs/workflow/refresh-failed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/refresh-failed.html?theme=light&chrome=0) |
| Workflow · choose replacement | [Dark](dialogs/workflow/refreshed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/refreshed.html?theme=light&chrome=0) |
| Workflow · new required branch | [Dark](dialogs/workflow/replacement.html?theme=dark&chrome=0) · [Light](dialogs/workflow/replacement.html?theme=light&chrome=0) |
| Workflow · replacement validated | [Dark](dialogs/workflow/updated.html?theme=dark&chrome=0) · [Light](dialogs/workflow/updated.html?theme=light&chrome=0) |
| Workflow · workflow withdrawn | [Dark](dialogs/workflow/withdrawn.html?theme=dark&chrome=0) · [Light](dialogs/workflow/withdrawn.html?theme=light&chrome=0) |
| Workflow · review inputs | [Dark](dialogs/workflow/review.html?theme=dark&chrome=0) · [Light](dialogs/workflow/review.html?theme=light&chrome=0) |
| Workflow · long value | [Dark](dialogs/workflow/long.html?theme=dark&chrome=0) · [Light](dialogs/workflow/long.html?theme=light&chrome=0) |
| Workflow · translated value | [Dark](dialogs/workflow/mixed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/mixed.html?theme=light&chrome=0) |
| Workflow · final answer requested | [Dark](dialogs/workflow/shared.html?theme=dark&chrome=0) · [Light](dialogs/workflow/shared.html?theme=light&chrome=0) |
| Workflow · connection interrupted | [Dark](dialogs/workflow/connection.html?theme=dark&chrome=0) · [Light](dialogs/workflow/connection.html?theme=light&chrome=0) |
| Workflow · unsaved changes | [Dark](dialogs/workflow/discard.html?theme=dark&chrome=0) · [Light](dialogs/workflow/discard.html?theme=light&chrome=0) |
| Workflow · local owner | [Dark](dialogs/workflow/local.html?theme=dark&chrome=0) · [Light](dialogs/workflow/local.html?theme=light&chrome=0) |
| Workflow · another request | [Dark](dialogs/workflow/another.html?theme=dark&chrome=0) · [Light](dialogs/workflow/another.html?theme=light&chrome=0) |
| Release issue | [Dark](dialogs/detail/default.html?theme=dark&chrome=0) · [Light](dialogs/detail/default.html?theme=light&chrome=0) |
| Release · pending | [Dark](dialogs/detail/busy.html?theme=dark&chrome=0) · [Light](dialogs/detail/busy.html?theme=light&chrome=0) |
| Release · invalid target | [Dark](dialogs/detail/invalid.html?theme=dark&chrome=0) · [Light](dialogs/detail/invalid.html?theme=light&chrome=0) |
| Release · failed | [Dark](dialogs/detail/failed.html?theme=dark&chrome=0) · [Light](dialogs/detail/failed.html?theme=light&chrome=0) |
| Release · offline target | [Dark](dialogs/detail/offline-target.html?theme=dark&chrome=0) · [Light](dialogs/detail/offline-target.html?theme=light&chrome=0) |
| First release | [Dark](dialogs/detail/first.html?theme=dark&chrome=0) · [Light](dialogs/detail/first.html?theme=light&chrome=0) |
| Board · inspect #24 | [Dark](dialogs/detail/board-24.html?theme=dark&chrome=0) · [Light](dialogs/detail/board-24.html?theme=light&chrome=0) |
| Board · inspect #25 | [Dark](dialogs/detail/board-25.html?theme=dark&chrome=0) · [Light](dialogs/detail/board-25.html?theme=light&chrome=0) |
| Issue · inspect saved | [Dark](dialogs/detail/saved.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved.html?theme=light&chrome=0) |
| Issue · inspect Studio | [Dark](dialogs/detail/saved-studio.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-studio.html?theme=light&chrome=0) |
| Issue · inspect Mini | [Dark](dialogs/detail/saved-mini.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-mini.html?theme=light&chrome=0) |
| Issue · inspect Air | [Dark](dialogs/detail/saved-air.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-air.html?theme=light&chrome=0) |
| Issue · inspect Pro | [Dark](dialogs/detail/saved-pro.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-pro.html?theme=light&chrome=0) |
| Release · already released | [Dark](dialogs/detail/already.html?theme=dark&chrome=0) · [Light](dialogs/detail/already.html?theme=light&chrome=0) |
| Release · board refresh | [Dark](dialogs/detail/refresh.html?theme=dark&chrome=0) · [Light](dialogs/detail/refresh.html?theme=light&chrome=0) |
| Release · target changed | [Dark](dialogs/detail/changed.html?theme=dark&chrome=0) · [Light](dialogs/detail/changed.html?theme=light&chrome=0) |
| Release · unpinned | [Dark](dialogs/detail/unpinned.html?theme=dark&chrome=0) · [Light](dialogs/detail/unpinned.html?theme=light&chrome=0) |
| Release · saved offline | [Dark](dialogs/detail/saved-offline.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-offline.html?theme=light&chrome=0) |
| Release · removed pin | [Dark](dialogs/detail/removed.html?theme=dark&chrome=0) · [Light](dialogs/detail/removed.html?theme=light&chrome=0) |
| Release · permission lost | [Dark](dialogs/detail/permission.html?theme=dark&chrome=0) · [Light](dialogs/detail/permission.html?theme=light&chrome=0) |
| Release · wrong board | [Dark](dialogs/detail/foreign.html?theme=dark&chrome=0) · [Light](dialogs/detail/foreign.html?theme=light&chrome=0) |
| Release · no prompt permission | [Dark](dialogs/detail/disallowed.html?theme=dark&chrome=0) · [Light](dialogs/detail/disallowed.html?theme=light&chrome=0) |
| Release · answer requested | [Dark](dialogs/detail/shared.html?theme=dark&chrome=0) · [Light](dialogs/detail/shared.html?theme=light&chrome=0) |
| Release · local restriction | [Dark](dialogs/detail/policy.html?theme=dark&chrome=0) · [Light](dialogs/detail/policy.html?theme=light&chrome=0) |
| Release · API down | [Dark](dialogs/detail/unreachable.html?theme=dark&chrome=0) · [Light](dialogs/detail/unreachable.html?theme=light&chrome=0) |
| Release · no online machine | [Dark](dialogs/detail/unavailable.html?theme=dark&chrome=0) · [Light](dialogs/detail/unavailable.html?theme=light&chrome=0) |
| Release · long prompt | [Dark](dialogs/detail/long.html?theme=dark&chrome=0) · [Light](dialogs/detail/long.html?theme=light&chrome=0) |
| Release · renamed machine | [Dark](dialogs/detail/renamed.html?theme=dark&chrome=0) · [Light](dialogs/detail/renamed.html?theme=light&chrome=0) |
| Release · disconnected | [Dark](dialogs/detail/disconnected.html?theme=dark&chrome=0) · [Light](dialogs/detail/disconnected.html?theme=light&chrome=0) |
| Release · retry reviewed | [Dark](dialogs/detail/restored.html?theme=dark&chrome=0) · [Light](dialogs/detail/restored.html?theme=light&chrome=0) |
| Release · check status | [Dark](dialogs/detail/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/detail/uncertain.html?theme=light&chrome=0) |
| Release · prompt hidden | [Dark](dialogs/detail/collapsed.html?theme=dark&chrome=0) · [Light](dialogs/detail/collapsed.html?theme=light&chrome=0) |
| Release · translated | [Dark](dialogs/detail/translated.html?theme=dark&chrome=0) · [Light](dialogs/detail/translated.html?theme=light&chrome=0) |
| Release · assignment changed during review | [Dark](dialogs/detail/stale.html?theme=dark&chrome=0) · [Light](dialogs/detail/stale.html?theme=light&chrome=0) |
| Release · local owner | [Dark](dialogs/detail/local.html?theme=dark&chrome=0) · [Light](dialogs/detail/local.html?theme=light&chrome=0) |
| Release · check saved target | [Dark](dialogs/detail/saved-target.html?theme=dark&chrome=0) · [Light](dialogs/detail/saved-target.html?theme=light&chrome=0) |
| Release · removed new pin | [Dark](dialogs/detail/new-removed.html?theme=dark&chrome=0) · [Light](dialogs/detail/new-removed.html?theme=light&chrome=0) |
| Release · new pin offline | [Dark](dialogs/detail/new-offline.html?theme=dark&chrome=0) · [Light](dialogs/detail/new-offline.html?theme=light&chrome=0) |
| Receipt | [Dark](dialogs/receipt/default.html?theme=dark&chrome=0) · [Light](dialogs/receipt/default.html?theme=light&chrome=0) |
| Receipt · finding receipt | [Dark](dialogs/receipt/busy.html?theme=dark&chrome=0) · [Light](dialogs/receipt/busy.html?theme=light&chrome=0) |
| Receipt · lookup failed | [Dark](dialogs/receipt/failed.html?theme=dark&chrome=0) · [Light](dialogs/receipt/failed.html?theme=light&chrome=0) |
| Receipt · claimed before start | [Dark](dialogs/receipt/claimed.html?theme=dark&chrome=0) · [Light](dialogs/receipt/claimed.html?theme=light&chrome=0) |
| Receipt · ready offline | [Dark](dialogs/receipt/ready.html?theme=dark&chrome=0) · [Light](dialogs/receipt/ready.html?theme=light&chrome=0) |
| Issue receipt · 25 | [Dark](dialogs/receipt/issued.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued.html?theme=light&chrome=0) |
| Issue receipt · 24 | [Dark](dialogs/receipt/issued-24.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-24.html?theme=light&chrome=0) |
| Issue receipt · 35 | [Dark](dialogs/receipt/issued-35.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-35.html?theme=light&chrome=0) |
| Issue receipt · first board | [Dark](dialogs/receipt/issued-first.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-first.html?theme=light&chrome=0) |
| Issue receipt · offline | [Dark](dialogs/receipt/issued-offline.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-offline.html?theme=light&chrome=0) |
| Issue receipt · sharing requested | [Dark](dialogs/receipt/issued-shared.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-shared.html?theme=light&chrome=0) |
| Issue receipt · unassigned | [Dark](dialogs/receipt/issued-any.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-any.html?theme=light&chrome=0) |
| Issue receipt · API down | [Dark](dialogs/receipt/issued-api.html?theme=dark&chrome=0) · [Light](dialogs/receipt/issued-api.html?theme=light&chrome=0) |
| Job receipt · any | [Dark](dialogs/receipt/job.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job.html?theme=light&chrome=0) |
| Job receipt · Studio | [Dark](dialogs/receipt/job-studio.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-studio.html?theme=light&chrome=0) |
| Job receipt · Air | [Dark](dialogs/receipt/job-air.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-air.html?theme=light&chrome=0) |
| Job receipt · Mini | [Dark](dialogs/receipt/job-mini.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-mini.html?theme=light&chrome=0) |
| Job receipt · Pro | [Dark](dialogs/receipt/job-pro.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-pro.html?theme=light&chrome=0) |
| Job receipt · first board | [Dark](dialogs/receipt/job-first.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-first.html?theme=light&chrome=0) |
| Job receipt · recovered | [Dark](dialogs/receipt/job-recovered.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-recovered.html?theme=light&chrome=0) |
| Job receipt · shared | [Dark](dialogs/receipt/job-shared.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-shared.html?theme=light&chrome=0) |
| Job receipt · waiting | [Dark](dialogs/receipt/job-waiting.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-waiting.html?theme=light&chrome=0) |
| Job receipt · another | [Dark](dialogs/receipt/job-another.html?theme=dark&chrome=0) · [Light](dialogs/receipt/job-another.html?theme=light&chrome=0) |
| Workflow receipt · any | [Dark](dialogs/receipt/flow.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow.html?theme=light&chrome=0) |
| Workflow receipt · Studio | [Dark](dialogs/receipt/flow-studio.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-studio.html?theme=light&chrome=0) |
| Workflow receipt · Air | [Dark](dialogs/receipt/flow-air.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-air.html?theme=light&chrome=0) |
| Workflow receipt · Mini | [Dark](dialogs/receipt/flow-mini.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-mini.html?theme=light&chrome=0) |
| Workflow receipt · Pro | [Dark](dialogs/receipt/flow-pro.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-pro.html?theme=light&chrome=0) |
| Workflow receipt · Test | [Dark](dialogs/receipt/flow-test.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-test.html?theme=light&chrome=0) |
| Workflow receipt · Report | [Dark](dialogs/receipt/flow-report.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-report.html?theme=light&chrome=0) |
| Workflow receipt · replacement | [Dark](dialogs/receipt/flow-updated.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-updated.html?theme=light&chrome=0) |
| Workflow receipt · recovered | [Dark](dialogs/receipt/flow-recovered.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-recovered.html?theme=light&chrome=0) |
| Workflow receipt · shared | [Dark](dialogs/receipt/flow-shared.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-shared.html?theme=light&chrome=0) |
| Workflow receipt · another | [Dark](dialogs/receipt/flow-another.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-another.html?theme=light&chrome=0) |
| Workflow receipt · Release | [Dark](dialogs/receipt/flow-large.html?theme=dark&chrome=0) · [Light](dialogs/receipt/flow-large.html?theme=light&chrome=0) |
| Receipt · accepted locally | [Dark](dialogs/receipt/accepted.html?theme=dark&chrome=0) · [Light](dialogs/receipt/accepted.html?theme=light&chrome=0) |
| Receipt · already running | [Dark](dialogs/receipt/running.html?theme=dark&chrome=0) · [Light](dialogs/receipt/running.html?theme=light&chrome=0) |
| Receipt · acceptance unknown | [Dark](dialogs/receipt/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/receipt/uncertain.html?theme=light&chrome=0) |
| Run details | [Dark](dialogs/result/default.html?theme=dark&chrome=0) · [Light](dialogs/result/default.html?theme=light&chrome=0) |
| Run · loading history | [Dark](dialogs/result/busy.html?theme=dark&chrome=0) · [Light](dialogs/result/busy.html?theme=light&chrome=0) |
| Run · no access | [Dark](dialogs/result/invalid.html?theme=dark&chrome=0) · [Light](dialogs/result/invalid.html?theme=light&chrome=0) |
| Run · history unavailable | [Dark](dialogs/result/failed.html?theme=dark&chrome=0) · [Light](dialogs/result/failed.html?theme=light&chrome=0) |
| Run · waiting for capacity | [Dark](dialogs/result/queued.html?theme=dark&chrome=0) · [Light](dialogs/result/queued.html?theme=light&chrome=0) |
| Run · reported executor | [Dark](dialogs/result/running.html?theme=dark&chrome=0) · [Light](dialogs/result/running.html?theme=light&chrome=0) |
| Uncertain submission | [Dark](dialogs/result/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/result/uncertain.html?theme=light&chrome=0) |
| Run · many reports | [Dark](dialogs/result/scroll.html?theme=dark&chrome=0) · [Light](dialogs/result/scroll.html?theme=light&chrome=0) |
| Board · inspect #23 | [Dark](dialogs/result/board-23.html?theme=dark&chrome=0) · [Light](dialogs/result/board-23.html?theme=light&chrome=0) |
| Board · inspect #26 | [Dark](dialogs/result/board-26.html?theme=dark&chrome=0) · [Light](dialogs/result/board-26.html?theme=light&chrome=0) |
| Board · inspect #27 | [Dark](dialogs/result/board-27.html?theme=dark&chrome=0) · [Light](dialogs/result/board-27.html?theme=light&chrome=0) |
| Board · inspect #28 | [Dark](dialogs/result/board-28.html?theme=dark&chrome=0) · [Light](dialogs/result/board-28.html?theme=light&chrome=0) |
| Board · inspect #29 | [Dark](dialogs/result/board-29.html?theme=dark&chrome=0) · [Light](dialogs/result/board-29.html?theme=light&chrome=0) |
| Board · inspect #30 | [Dark](dialogs/result/board-30.html?theme=dark&chrome=0) · [Light](dialogs/result/board-30.html?theme=light&chrome=0) |
| Board · inspect #31 | [Dark](dialogs/result/board-31.html?theme=dark&chrome=0) · [Light](dialogs/result/board-31.html?theme=light&chrome=0) |
| Board · inspect #32 | [Dark](dialogs/result/board-32.html?theme=dark&chrome=0) · [Light](dialogs/result/board-32.html?theme=light&chrome=0) |
| Board · inspect #33 | [Dark](dialogs/result/board-33.html?theme=dark&chrome=0) · [Light](dialogs/result/board-33.html?theme=light&chrome=0) |
| Board · inspect #34 | [Dark](dialogs/result/board-34.html?theme=dark&chrome=0) · [Light](dialogs/result/board-34.html?theme=light&chrome=0) |
| Job opened · Inspect | [Dark](dialogs/result/job.html?theme=dark&chrome=0) · [Light](dialogs/result/job.html?theme=light&chrome=0) |
| Job opened · Inspect Mini | [Dark](dialogs/result/job-mini.html?theme=dark&chrome=0) · [Light](dialogs/result/job-mini.html?theme=light&chrome=0) |
| Job opened · Inspect first board | [Dark](dialogs/result/job-first.html?theme=dark&chrome=0) · [Light](dialogs/result/job-first.html?theme=light&chrome=0) |
| Job opened · Inspect another | [Dark](dialogs/result/job-another.html?theme=dark&chrome=0) · [Light](dialogs/result/job-another.html?theme=light&chrome=0) |
| Workflow opened · Inspect | [Dark](dialogs/result/flow.html?theme=dark&chrome=0) · [Light](dialogs/result/flow.html?theme=light&chrome=0) |
| Workflow opened · Inspect Mini | [Dark](dialogs/result/flow-mini.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-mini.html?theme=light&chrome=0) |
| Workflow opened · Inspect Test | [Dark](dialogs/result/flow-test.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-test.html?theme=light&chrome=0) |
| Workflow opened · Inspect replacement | [Dark](dialogs/result/flow-updated.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-updated.html?theme=light&chrome=0) |
| Workflow opened · Inspect Report | [Dark](dialogs/result/flow-report.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-report.html?theme=light&chrome=0) |
| Workflow opened · Inspect Pro | [Dark](dialogs/result/flow-pro.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-pro.html?theme=light&chrome=0) |
| Workflow opened · Inspect Release | [Dark](dialogs/result/flow-large.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-large.html?theme=light&chrome=0) |
| Workflow opened · Inspect another | [Dark](dialogs/result/flow-another.html?theme=dark&chrome=0) · [Light](dialogs/result/flow-another.html?theme=light&chrome=0) |
| Run · blocked then queued | [Dark](dialogs/result/wait.html?theme=dark&chrome=0) · [Light](dialogs/result/wait.html?theme=light&chrome=0) |
| Run · unknown queue entry | [Dark](dialogs/result/missing-queue.html?theme=dark&chrome=0) · [Light](dialogs/result/missing-queue.html?theme=light&chrome=0) |
| Run · start unobserved | [Dark](dialogs/result/missing-start.html?theme=dark&chrome=0) · [Light](dialogs/result/missing-start.html?theme=light&chrome=0) |
| Run · waiting reason absent | [Dark](dialogs/result/no-reason.html?theme=dark&chrome=0) · [Light](dialogs/result/no-reason.html?theme=light&chrome=0) |
| Run · waiting for prerequisite | [Dark](dialogs/result/blocked.html?theme=dark&chrome=0) · [Light](dialogs/result/blocked.html?theme=light&chrome=0) |
| Run · immediate start | [Dark](dialogs/result/instant.html?theme=dark&chrome=0) · [Light](dialogs/result/instant.html?theme=light&chrome=0) |
| Run · still waiting | [Dark](dialogs/result/waiting.html?theme=dark&chrome=0) · [Light](dialogs/result/waiting.html?theme=light&chrome=0) |
| Run · no local confirmation | [Dark](dialogs/result/uncertain-job.html?theme=dark&chrome=0) · [Light](dialogs/result/uncertain-job.html?theme=light&chrome=0) |
| Run · workflow refused | [Dark](dialogs/result/refused.html?theme=dark&chrome=0) · [Light](dialogs/result/refused.html?theme=light&chrome=0) |
| Run · permission withdrawn | [Dark](dialogs/result/permission.html?theme=dark&chrome=0) · [Light](dialogs/result/permission.html?theme=light&chrome=0) |
| Run · answer private | [Dark](dialogs/result/private.html?theme=dark&chrome=0) · [Light](dialogs/result/private.html?theme=light&chrome=0) |
| Run · explicit answer | [Dark](dialogs/result/shared.html?theme=dark&chrome=0) · [Light](dialogs/result/shared.html?theme=light&chrome=0) |
| Run · bounded answer | [Dark](dialogs/result/truncated.html?theme=dark&chrome=0) · [Light](dialogs/result/truncated.html?theme=light&chrome=0) |
| Run · sharing blocked | [Dark](dialogs/result/policy.html?theme=dark&chrome=0) · [Light](dialogs/result/policy.html?theme=light&chrome=0) |
| Run · answer unavailable | [Dark](dialogs/result/no-answer.html?theme=dark&chrome=0) · [Light](dialogs/result/no-answer.html?theme=light&chrome=0) |
| Run · reported failure | [Dark](dialogs/result/failed-run.html?theme=dark&chrome=0) · [Light](dialogs/result/failed-run.html?theme=light&chrome=0) |
| Run · workflow jobs | [Dark](dialogs/result/multiple.html?theme=dark&chrome=0) · [Light](dialogs/result/multiple.html?theme=light&chrome=0) |
| Run · mixed job states | [Dark](dialogs/result/partial.html?theme=dark&chrome=0) · [Light](dialogs/result/partial.html?theme=light&chrome=0) |
| Run · parallel starts | [Dark](dialogs/result/parallel.html?theme=dark&chrome=0) · [Light](dialogs/result/parallel.html?theme=light&chrome=0) |
| Run · claim retained | [Dark](dialogs/result/interrupted.html?theme=dark&chrome=0) · [Light](dialogs/result/interrupted.html?theme=light&chrome=0) |
| Run · monitoring resumed | [Dark](dialogs/result/restart.html?theme=dark&chrome=0) · [Light](dialogs/result/restart.html?theme=light&chrome=0) |
| Run · reconciled job | [Dark](dialogs/result/reconciled.html?theme=dark&chrome=0) · [Light](dialogs/result/reconciled.html?theme=light&chrome=0) |
| Run · execution unreported | [Dark](dialogs/result/missing-executor.html?theme=dark&chrome=0) · [Light](dialogs/result/missing-executor.html?theme=light&chrome=0) |
| Run · remote executor | [Dark](dialogs/result/remote.html?theme=dark&chrome=0) · [Light](dialogs/result/remote.html?theme=light&chrome=0) |
| Run · previous claimant | [Dark](dialogs/result/retired.html?theme=dark&chrome=0) · [Light](dialogs/result/retired.html?theme=light&chrome=0) |
| Run · same name | [Dark](dialogs/result/renamed.html?theme=dark&chrome=0) · [Light](dialogs/result/renamed.html?theme=light&chrome=0) |
| Run · same instant | [Dark](dialogs/result/same-time.html?theme=dark&chrome=0) · [Light](dialogs/result/same-time.html?theme=light&chrome=0) |
| Run · repeat acknowledged | [Dark](dialogs/result/repeat.html?theme=dark&chrome=0) · [Light](dialogs/result/repeat.html?theme=light&chrome=0) |
| Run · selected interruption | [Dark](dialogs/result/event.html?theme=dark&chrome=0) · [Light](dialogs/result/event.html?theme=light&chrome=0) |
| Run · no faults | [Dark](dialogs/result/clear.html?theme=dark&chrome=0) · [Light](dialogs/result/clear.html?theme=light&chrome=0) |
| Run · released issue | [Dark](dialogs/result/issues.html?theme=dark&chrome=0) · [Light](dialogs/result/issues.html?theme=light&chrome=0) |
| Run · translated result | [Dark](dialogs/result/translated.html?theme=dark&chrome=0) · [Light](dialogs/result/translated.html?theme=light&chrome=0) |
| Run · long local ID | [Dark](dialogs/result/long-id.html?theme=dark&chrome=0) · [Light](dialogs/result/long-id.html?theme=light&chrome=0) |
| Run · earlier report | [Dark](dialogs/result/stale.html?theme=dark&chrome=0) · [Light](dialogs/result/stale.html?theme=light&chrome=0) |
| Run · recovered claim | [Dark](dialogs/result/recovered.html?theme=dark&chrome=0) · [Light](dialogs/result/recovered.html?theme=light&chrome=0) |
| Run · before execution | [Dark](dialogs/result/before-start.html?theme=dark&chrome=0) · [Light](dialogs/result/before-start.html?theme=light&chrome=0) |
| Run · before final status | [Dark](dialogs/result/before-finish.html?theme=dark&chrome=0) · [Light](dialogs/result/before-finish.html?theme=light&chrome=0) |
| Run · archived outcome | [Dark](dialogs/result/archive.html?theme=dark&chrome=0) · [Light](dialogs/result/archive.html?theme=light&chrome=0) |
| Run · receipt only | [Dark](dialogs/result/receipt.html?theme=dark&chrome=0) · [Light](dialogs/result/receipt.html?theme=light&chrome=0) |
| Run · progress update | [Dark](dialogs/result/progress.html?theme=dark&chrome=0) · [Light](dialogs/result/progress.html?theme=light&chrome=0) |
| Run · missing phase boundary | [Dark](dialogs/result/wait-gap.html?theme=dark&chrome=0) · [Light](dialogs/result/wait-gap.html?theme=light&chrome=0) |
| Run · queue entered twice | [Dark](dialogs/result/requeued.html?theme=dark&chrome=0) · [Light](dialogs/result/requeued.html?theme=light&chrome=0) |
| Run · cancelled while blocked | [Dark](dialogs/result/cancelled-wait.html?theme=dark&chrome=0) · [Light](dialogs/result/cancelled-wait.html?theme=light&chrome=0) |
| Run · after cancellation | [Dark](dialogs/result/fresh-wait.html?theme=dark&chrome=0) · [Light](dialogs/result/fresh-wait.html?theme=light&chrome=0) |
| Run · waiting at playhead | [Dark](dialogs/result/wait-cutoff.html?theme=dark&chrome=0) · [Light](dialogs/result/wait-cutoff.html?theme=light&chrome=0) |
| Run · unmatched reason | [Dark](dialogs/result/reason-mismatch.html?theme=dark&chrome=0) · [Light](dialogs/result/reason-mismatch.html?theme=light&chrome=0) |
| Run · confirmed reason | [Dark](dialogs/result/reason-verified.html?theme=dark&chrome=0) · [Light](dialogs/result/reason-verified.html?theme=light&chrome=0) |
| Run · reason for another run | [Dark](dialogs/result/wrong-run.html?theme=dark&chrome=0) · [Light](dialogs/result/wrong-run.html?theme=light&chrome=0) |
| Run · reason from a prior wait | [Dark](dialogs/result/old-reason.html?theme=dark&chrome=0) · [Light](dialogs/result/old-reason.html?theme=light&chrome=0) |
| Run · unavailable reason | [Dark](dialogs/result/private-reason.html?theme=dark&chrome=0) · [Light](dialogs/result/private-reason.html?theme=light&chrome=0) |
| Run · changed queue reason | [Dark](dialogs/result/new-reason.html?theme=dark&chrome=0) · [Light](dialogs/result/new-reason.html?theme=light&chrome=0) |
| Run · queued after a block | [Dark](dialogs/result/open-queue.html?theme=dark&chrome=0) · [Light](dialogs/result/open-queue.html?theme=light&chrome=0) |
| Run · blocked a second time | [Dark](dialogs/result/open-block.html?theme=dark&chrome=0) · [Light](dialogs/result/open-block.html?theme=light&chrome=0) |
| Run · wait through interruption | [Dark](dialogs/result/outage-wait.html?theme=dark&chrome=0) · [Light](dialogs/result/outage-wait.html?theme=light&chrome=0) |
| Run · unobserved middle | [Dark](dialogs/result/missing-span.html?theme=dark&chrome=0) · [Light](dialogs/result/missing-span.html?theme=light&chrome=0) |
| Run · job ended before start | [Dark](dialogs/result/no-start.html?theme=dark&chrome=0) · [Light](dialogs/result/no-start.html?theme=light&chrome=0) |
| Run · oldest wait in workflow | [Dark](dialogs/result/longest.html?theme=dark&chrome=0) · [Light](dialogs/result/longest.html?theme=light&chrome=0) |
| Run · equal open ages | [Dark](dialogs/result/queue-tie.html?theme=dark&chrome=0) · [Light](dialogs/result/queue-tie.html?theme=light&chrome=0) |
| Run · no open waits | [Dark](dialogs/result/wait-finished.html?theme=dark&chrome=0) · [Light](dialogs/result/wait-finished.html?theme=light&chrome=0) |
| Run · start without queue | [Dark](dialogs/result/empty-wait.html?theme=dark&chrome=0) · [Light](dialogs/result/empty-wait.html?theme=light&chrome=0) |
| Run · blocked after queue | [Dark](dialogs/result/wait-split.html?theme=dark&chrome=0) · [Light](dialogs/result/wait-split.html?theme=light&chrome=0) |
| Run · late phase update | [Dark](dialogs/result/waiting-cycle.html?theme=dark&chrome=0) · [Light](dialogs/result/waiting-cycle.html?theme=light&chrome=0) |
| Run · last second before start | [Dark](dialogs/result/near-start.html?theme=dark&chrome=0) · [Light](dialogs/result/near-start.html?theme=light&chrome=0) |
| Run · at start | [Dark](dialogs/result/first-start.html?theme=dark&chrome=0) · [Light](dialogs/result/first-start.html?theme=light&chrome=0) |
| Run · replaced phase reason | [Dark](dialogs/result/finish-cycle.html?theme=dark&chrome=0) · [Light](dialogs/result/finish-cycle.html?theme=light&chrome=0) |
| Review interval | [Dark](dialogs/interval/default.html?theme=dark&chrome=0) · [Light](dialogs/interval/default.html?theme=light&chrome=0) |
| Layout | [Dark](dialogs/layout/default.html?theme=dark&chrome=0) · [Light](dialogs/layout/default.html?theme=light&chrome=0) |
| Feedback · saved in Ready | [Dark](notifications/feedback/info.html?theme=dark&chrome=0) · [Light](notifications/feedback/info.html?theme=light&chrome=0) |
| Feedback · new private issue | [Dark](notifications/feedback/success.html?theme=dark&chrome=0) · [Light](notifications/feedback/success.html?theme=light&chrome=0) |
| Feedback · unavailable target | [Dark](notifications/feedback/warning.html?theme=dark&chrome=0) · [Light](notifications/feedback/warning.html?theme=light&chrome=0) |
| Feedback · result uncertain | [Dark](notifications/feedback/danger.html?theme=dark&chrome=0) · [Light](notifications/feedback/danger.html?theme=light&chrome=0) |
| Feedback · several changes | [Dark](notifications/feedback/stacked.html?theme=dark&chrome=0) · [Light](notifications/feedback/stacked.html?theme=light&chrome=0) |
| Feedback · interrupted request | [Dark](notifications/feedback/with-action.html?theme=dark&chrome=0) · [Light](notifications/feedback/with-action.html?theme=light&chrome=0) |
| Feedback · waiting locally | [Dark](notifications/feedback/accepted.html?theme=dark&chrome=0) · [Light](notifications/feedback/accepted.html?theme=light&chrome=0) |
| Feedback · different request | [Dark](notifications/feedback/conflict.html?theme=dark&chrome=0) · [Light](notifications/feedback/conflict.html?theme=light&chrome=0) |
| Feedback · completed work | [Dark](notifications/feedback/complete.html?theme=dark&chrome=0) · [Light](notifications/feedback/complete.html?theme=light&chrome=0) |
| Feedback · report stopped | [Dark](notifications/feedback/stopped.html?theme=dark&chrome=0) · [Light](notifications/feedback/stopped.html?theme=light&chrome=0) |
| Feedback · matching receipt | [Dark](notifications/feedback/confirmed.html?theme=dark&chrome=0) · [Light](notifications/feedback/confirmed.html?theme=light&chrome=0) |
| Feedback · failed to start | [Dark](notifications/feedback/failure.html?theme=dark&chrome=0) · [Light](notifications/feedback/failure.html?theme=light&chrome=0) |
| Feedback · pinned target | [Dark](notifications/feedback/pinned.html?theme=dark&chrome=0) · [Light](notifications/feedback/pinned.html?theme=light&chrome=0) |
| Connection · verifying targets | [Dark](notifications/connection/info.html?theme=dark&chrome=0) · [Light](notifications/connection/info.html?theme=light&chrome=0) |
| Connection · available | [Dark](notifications/connection/success.html?theme=dark&chrome=0) · [Light](notifications/connection/success.html?theme=light&chrome=0) |
| Connection · waiting | [Dark](notifications/connection/warning.html?theme=dark&chrome=0) · [Light](notifications/connection/warning.html?theme=light&chrome=0) |
| Connection · refresh failed | [Dark](notifications/connection/danger.html?theme=dark&chrome=0) · [Light](notifications/connection/danger.html?theme=light&chrome=0) |
| Connection · interrupted | [Dark](notifications/connection/persistent.html?theme=dark&chrome=0) · [Light](notifications/connection/persistent.html?theme=light&chrome=0) |
| Connection · replace snapshot | [Dark](notifications/connection/with-action.html?theme=dark&chrome=0) · [Light](notifications/connection/with-action.html?theme=light&chrome=0) |

## Check the gallery

Run these commands from the repository root with Playwright and Chromium installed. The screenshot output stays outside the repository.

```sh
python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks
python3 .agents/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks --out "${TMPDIR:-/tmp}/tutti-mocks"
npm run test:design
```

The gallery links the shared [tokens](../design-system/tokens/tokens.css), [components](../design-system/assets/components.css) and [Mission Control styles](../design-system/assets/mission-control.css). The stock gallery generator targets a standalone kit. Preserve these links and the theme controls when refreshing the index.

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | local | missing | partial | offline | reconnecting | forbidden | selected | machine | faults | table | no-results | maximized | custom | unavailable | chart | list | tall | edge | long | factory | factory-air | factory-empty | factory-no-results | factory-loading | factory-expired | factory-unavailable | factory-error | factory-failed | factory-partial | factory-capacity | factory-long | factory-disabled | factory-local | board-loading | board-failed | created | paired | unselected | drafts | issued | issued-24 | issued-35 | issued-first | issued-offline | job | job-mini | job-first | job-another | flow | flow-mini | flow-test | flow-updated | flow-report | flow-pro | flow-large | flow-another | follow-23 | follow-26 | follow-27 | follow-28 | follow-29 | follow-30 | follow-31 | follow-32 | follow-33 | follow-34 | filter-air | filter-mini | filter-pro | filter-renamed | filter-duplicate | filter-unknown | peers | filter-expired | filter-capacity | filter-off | filter-lost | session-lost | paused-run | paused-machine | fail-once | expired-cursor | resume-denied | resume-expired | checking-access | checking-targets | initial-read | initial-error | resync | resumed | replaced | continuity | connecting | late-batch | behind | resume-error | target-error | target-change | local-offline | new-snapshot | repeat-snapshot | opening-stream | local-retry | resume-scope | locked | verified | lost-receipt | tracked | acceptance | quiet | same-id | unlisted | zeros | threshold | expired-reading | late | readings | nobody | sparse | gaps | baseline | before | single-sample | staggered | independent | tied | report-order | cancelled | many-waits | finished-only | blocked-only | idle-source | two-steps | combined-wait | point | point-table | range-five | range-thirty | evidence | contributors | older-only | one-sided | burst | late-zero | baseline-start | source-edge | same-level | event-open | event-run | event-late | event-tie | event-retry | event-unknown | event-empty | event-cause | event-missing | event-interrupted | event-resumed | event-claimed | event-names | event-many | event-multiple | event-distant | event-failed | event-detail | stale | playing | reverse | continuous | buffering | buffer-failed | archive-start | current-time | refresh-failed | returning | trace-26 | trace-27 | trace-28 | trace-29 | trace-30 | trace-31 | inspect-wait | inspect-missing-queue | inspect-missing-start | inspect-instant | inspect-refused | inspect-permission | inspect-private | inspect-shared | inspect-truncated | inspect-policy | inspect-no-answer | inspect-failed-run | inspect-missing-executor | inspect-remote | inspect-same-time | inspect-repeat | inspect-issues | inspect-translated | inspect-long-id | inspect-scroll | inspect-renamed | inspect-retired | inspect-wait-gap | inspect-requeued | inspect-cancelled-wait | inspect-missing-span | inspect-no-start | inspect-wait-finished | inspect-empty-wait | inspect-wait-split | inspect-finish-cycle | same-second | failure-selected | start-selected | faults-selected | tie-table | before-event | after-event | exchange-end | two-faults | event-interruption | activity-delay | event-edge | first | attention | ready | permission | version | blocked | private | interrupted | refreshing | claimed | renamed | removed | accepted | workflows | search | execution | no-issues | oldest | combined | any | failed-start | pinned | finished | issues | new | released | saved-studio | saved-mini | saved-air | saved-pro | after-studio | after-air | after-mini | after-pro | paused | invalid | submitting | expired | incorrect | limited | signed-out | signing-out | logout-failed | restart | slow | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Live dashboard (`live`) | [✅](pages/live/default.html) | [✅](pages/live/loading.html) | [✅](pages/live/empty.html) | [✅](pages/live/error.html) | [✅](pages/live/local.html) | [✅](pages/live/missing.html) | [✅](pages/live/partial.html) | [✅](pages/live/offline.html) | [✅](pages/live/reconnecting.html) | [✅](pages/live/forbidden.html) | [✅](pages/live/selected.html) | [✅](pages/live/machine.html) | [✅](pages/live/faults.html) | [✅](pages/live/table.html) | [✅](pages/live/no-results.html) | [✅](pages/live/maximized.html) | [✅](pages/live/custom.html) | [✅](pages/live/unavailable.html) | [✅](pages/live/chart.html) | [✅](pages/live/list.html) | [✅](pages/live/tall.html) | [✅](pages/live/edge.html) | [✅](pages/live/long.html) | [✅](pages/live/factory.html) | [✅](pages/live/factory-air.html) | [✅](pages/live/factory-empty.html) | [✅](pages/live/factory-no-results.html) | [✅](pages/live/factory-loading.html) | [✅](pages/live/factory-expired.html) | [✅](pages/live/factory-unavailable.html) | [✅](pages/live/factory-error.html) | [✅](pages/live/factory-failed.html) | [✅](pages/live/factory-partial.html) | [✅](pages/live/factory-capacity.html) | [✅](pages/live/factory-long.html) | [✅](pages/live/factory-disabled.html) | [✅](pages/live/factory-local.html) | [✅](pages/live/board-loading.html) | [✅](pages/live/board-failed.html) | [✅](pages/live/created.html) | [✅](pages/live/paired.html) | [✅](pages/live/unselected.html) | [✅](pages/live/drafts.html) | [✅](pages/live/issued.html) | [✅](pages/live/issued-24.html) | [✅](pages/live/issued-35.html) | [✅](pages/live/issued-first.html) | [✅](pages/live/issued-offline.html) | [✅](pages/live/job.html) | [✅](pages/live/job-mini.html) | [✅](pages/live/job-first.html) | [✅](pages/live/job-another.html) | [✅](pages/live/flow.html) | [✅](pages/live/flow-mini.html) | [✅](pages/live/flow-test.html) | [✅](pages/live/flow-updated.html) | [✅](pages/live/flow-report.html) | [✅](pages/live/flow-pro.html) | [✅](pages/live/flow-large.html) | [✅](pages/live/flow-another.html) | [✅](pages/live/follow-23.html) | [✅](pages/live/follow-26.html) | [✅](pages/live/follow-27.html) | [✅](pages/live/follow-28.html) | [✅](pages/live/follow-29.html) | [✅](pages/live/follow-30.html) | [✅](pages/live/follow-31.html) | [✅](pages/live/follow-32.html) | [✅](pages/live/follow-33.html) | [✅](pages/live/follow-34.html) | [✅](pages/live/filter-air.html) | [✅](pages/live/filter-mini.html) | [✅](pages/live/filter-pro.html) | [✅](pages/live/filter-renamed.html) | [✅](pages/live/filter-duplicate.html) | [✅](pages/live/filter-unknown.html) | [✅](pages/live/peers.html) | [✅](pages/live/filter-expired.html) | [✅](pages/live/filter-capacity.html) | [✅](pages/live/filter-off.html) | [✅](pages/live/filter-lost.html) | [✅](pages/live/session-lost.html) | [✅](pages/live/paused-run.html) | [✅](pages/live/paused-machine.html) | [✅](pages/live/fail-once.html) | [✅](pages/live/expired-cursor.html) | [✅](pages/live/resume-denied.html) | [✅](pages/live/resume-expired.html) | [✅](pages/live/checking-access.html) | [✅](pages/live/checking-targets.html) | [✅](pages/live/initial-read.html) | [✅](pages/live/initial-error.html) | [✅](pages/live/resync.html) | [✅](pages/live/resumed.html) | [✅](pages/live/replaced.html) | [✅](pages/live/continuity.html) | [✅](pages/live/connecting.html) | [✅](pages/live/late-batch.html) | [✅](pages/live/behind.html) | [✅](pages/live/resume-error.html) | [✅](pages/live/target-error.html) | [✅](pages/live/target-change.html) | [✅](pages/live/local-offline.html) | [✅](pages/live/new-snapshot.html) | [✅](pages/live/repeat-snapshot.html) | [✅](pages/live/opening-stream.html) | [✅](pages/live/local-retry.html) | [✅](pages/live/resume-scope.html) | [✅](pages/live/locked.html) | [✅](pages/live/verified.html) | [✅](pages/live/lost-receipt.html) | [✅](pages/live/tracked.html) | [✅](pages/live/acceptance.html) | [✅](pages/live/quiet.html) | [✅](pages/live/same-id.html) | [✅](pages/live/unlisted.html) | [✅](pages/live/zeros.html) | [✅](pages/live/threshold.html) | [✅](pages/live/expired-reading.html) | [✅](pages/live/late.html) | [✅](pages/live/readings.html) | [✅](pages/live/nobody.html) | [✅](pages/live/sparse.html) | [✅](pages/live/gaps.html) | [✅](pages/live/baseline.html) | [✅](pages/live/before.html) | [✅](pages/live/single-sample.html) | [✅](pages/live/staggered.html) | [✅](pages/live/independent.html) | [✅](pages/live/tied.html) | [✅](pages/live/report-order.html) | [✅](pages/live/cancelled.html) | [✅](pages/live/many-waits.html) | [✅](pages/live/finished-only.html) | [✅](pages/live/blocked-only.html) | [✅](pages/live/idle-source.html) | [✅](pages/live/two-steps.html) | [✅](pages/live/combined-wait.html) | [✅](pages/live/point.html) | [✅](pages/live/point-table.html) | [✅](pages/live/range-five.html) | [✅](pages/live/range-thirty.html) | [✅](pages/live/evidence.html) | [✅](pages/live/contributors.html) | [✅](pages/live/older-only.html) | [✅](pages/live/one-sided.html) | [✅](pages/live/burst.html) | [✅](pages/live/late-zero.html) | [✅](pages/live/baseline-start.html) | [✅](pages/live/source-edge.html) | [✅](pages/live/same-level.html) | [✅](pages/live/event-open.html) | [✅](pages/live/event-run.html) | [✅](pages/live/event-late.html) | [✅](pages/live/event-tie.html) | [✅](pages/live/event-retry.html) | [✅](pages/live/event-unknown.html) | [✅](pages/live/event-empty.html) | [✅](pages/live/event-cause.html) | [✅](pages/live/event-missing.html) | [✅](pages/live/event-interrupted.html) | [✅](pages/live/event-resumed.html) | [✅](pages/live/event-claimed.html) | [✅](pages/live/event-names.html) | [✅](pages/live/event-many.html) | [✅](pages/live/event-multiple.html) | [✅](pages/live/event-distant.html) | [✅](pages/live/event-failed.html) | [✅](pages/live/event-detail.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-008`, `L2-009`, `L2-010`, `L2-011`, `L2-012`, `L2-014`, `L2-015`, `L2-016`, `L2-017`, `L2-018` |
| Review telemetry (`review`) | [✅](pages/review/default.html) | [✅](pages/review/loading.html) | [✅](pages/review/empty.html) | [✅](pages/review/error.html) |  | [✅](pages/review/missing.html) |  | [✅](pages/review/offline.html) |  |  |  |  |  | [✅](pages/review/table.html) | [✅](pages/review/no-results.html) | [✅](pages/review/maximized.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/review/event-unknown.html) | [✅](pages/review/event-empty.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/review/stale.html) | [✅](pages/review/playing.html) | [✅](pages/review/reverse.html) | [✅](pages/review/continuous.html) | [✅](pages/review/buffering.html) | [✅](pages/review/buffer-failed.html) | [✅](pages/review/archive-start.html) | [✅](pages/review/current-time.html) | [✅](pages/review/refresh-failed.html) | [✅](pages/review/returning.html) | [✅](pages/review/trace-26.html) | [✅](pages/review/trace-27.html) | [✅](pages/review/trace-28.html) | [✅](pages/review/trace-29.html) | [✅](pages/review/trace-30.html) | [✅](pages/review/trace-31.html) | [✅](pages/review/inspect-wait.html) | [✅](pages/review/inspect-missing-queue.html) | [✅](pages/review/inspect-missing-start.html) | [✅](pages/review/inspect-instant.html) | [✅](pages/review/inspect-refused.html) | [✅](pages/review/inspect-permission.html) | [✅](pages/review/inspect-private.html) | [✅](pages/review/inspect-shared.html) | [✅](pages/review/inspect-truncated.html) | [✅](pages/review/inspect-policy.html) | [✅](pages/review/inspect-no-answer.html) | [✅](pages/review/inspect-failed-run.html) | [✅](pages/review/inspect-missing-executor.html) | [✅](pages/review/inspect-remote.html) | [✅](pages/review/inspect-same-time.html) | [✅](pages/review/inspect-repeat.html) | [✅](pages/review/inspect-issues.html) | [✅](pages/review/inspect-translated.html) | [✅](pages/review/inspect-long-id.html) | [✅](pages/review/inspect-scroll.html) | [✅](pages/review/inspect-renamed.html) | [✅](pages/review/inspect-retired.html) | [✅](pages/review/inspect-wait-gap.html) | [✅](pages/review/inspect-requeued.html) | [✅](pages/review/inspect-cancelled-wait.html) | [✅](pages/review/inspect-missing-span.html) | [✅](pages/review/inspect-no-start.html) | [✅](pages/review/inspect-wait-finished.html) | [✅](pages/review/inspect-empty-wait.html) | [✅](pages/review/inspect-wait-split.html) | [✅](pages/review/inspect-finish-cycle.html) | [✅](pages/review/same-second.html) | [✅](pages/review/failure-selected.html) | [✅](pages/review/start-selected.html) | [✅](pages/review/faults-selected.html) | [✅](pages/review/tie-table.html) | [✅](pages/review/before-event.html) | [✅](pages/review/after-event.html) | [✅](pages/review/exchange-end.html) | [✅](pages/review/two-faults.html) | [✅](pages/review/event-interruption.html) | [✅](pages/review/activity-delay.html) | [✅](pages/review/event-edge.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-006`, `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-016`, `L2-018`, `L2-019` |
| Work board (`board`) | [✅](pages/board/default.html) | [✅](pages/board/loading.html) | [✅](pages/board/empty.html) | [✅](pages/board/error.html) | [✅](pages/board/local.html) |  |  | [✅](pages/board/offline.html) |  | [✅](pages/board/forbidden.html) | [✅](pages/board/selected.html) |  |  |  | [✅](pages/board/no-results.html) |  |  |  |  |  |  | [✅](pages/board/edge.html) | [✅](pages/board/long.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/board/drafts.html) | [✅](pages/board/issued.html) | [✅](pages/board/issued-24.html) | [✅](pages/board/issued-35.html) | [✅](pages/board/issued-first.html) | [✅](pages/board/issued-offline.html) | [✅](pages/board/job.html) | [✅](pages/board/job-mini.html) | [✅](pages/board/job-first.html) | [✅](pages/board/job-another.html) | [✅](pages/board/flow.html) | [✅](pages/board/flow-mini.html) | [✅](pages/board/flow-test.html) | [✅](pages/board/flow-updated.html) | [✅](pages/board/flow-report.html) | [✅](pages/board/flow-pro.html) | [✅](pages/board/flow-large.html) | [✅](pages/board/flow-another.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/board/stale.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/board/first.html) | [✅](pages/board/attention.html) | [✅](pages/board/ready.html) | [✅](pages/board/permission.html) | [✅](pages/board/version.html) | [✅](pages/board/blocked.html) | [✅](pages/board/private.html) | [✅](pages/board/interrupted.html) | [✅](pages/board/refreshing.html) | [✅](pages/board/claimed.html) | [✅](pages/board/renamed.html) | [✅](pages/board/removed.html) | [✅](pages/board/accepted.html) | [✅](pages/board/workflows.html) | [✅](pages/board/search.html) | [✅](pages/board/execution.html) | [✅](pages/board/no-issues.html) | [✅](pages/board/oldest.html) | [✅](pages/board/combined.html) | [✅](pages/board/any.html) | [✅](pages/board/failed-start.html) | [✅](pages/board/pinned.html) | [✅](pages/board/finished.html) | [✅](pages/board/issues.html) | [✅](pages/board/new.html) | [✅](pages/board/released.html) | [✅](pages/board/saved-studio.html) | [✅](pages/board/saved-mini.html) | [✅](pages/board/saved-air.html) | [✅](pages/board/saved-pro.html) | [✅](pages/board/after-studio.html) | [✅](pages/board/after-air.html) | [✅](pages/board/after-mini.html) | [✅](pages/board/after-pro.html) | [✅](pages/board/paused.html) |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-006`, `L2-008`, `L2-014`, `L2-015` |
| Sign in (`login`) | [✅](pages/login/default.html) | [✅](pages/login/loading.html) | ➖ | [✅](pages/login/error.html) |  |  |  | [✅](pages/login/offline.html) | [✅](pages/login/reconnecting.html) | [✅](pages/login/forbidden.html) |  | [✅](pages/login/machine.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/login/interrupted.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/login/invalid.html) | [✅](pages/login/submitting.html) | [✅](pages/login/expired.html) | [✅](pages/login/incorrect.html) | [✅](pages/login/limited.html) | [✅](pages/login/signed-out.html) | [✅](pages/login/signing-out.html) | [✅](pages/login/logout-failed.html) | [✅](pages/login/restart.html) | [✅](pages/login/slow.html) | `L2-004`, `L2-006`, `L2-008`, `L2-015` |

### Dialogs

| Screen | default | busy | invalid | failed | empty | scroll | no-results | blank | limit | loading | error | filtered | valid | edge | conflict | local | selected | first | paired | duplicates | renamed | search | no-match | attention | claiming | offline | available | workflows | disabled | stale | refreshing | disconnected | names | peers | claims | enrolled | waiting | duplicate-pair | removed | removed-air | removed-mini | removed-pro | removed-cedar | last-removed | denied | second | unreachable | air | unknown | boundary | expired | new | workflow-only | no-work | prompt-only | pinned | retained | multiple | same-name | name | discovery-missing | discovery-empty | peer-list | peer-offline | peer-paused | peer-full | peer-suspect | peer-incompatible | peer-unreachable | peer-duplicates | peer-long | peer-cpu | peer-second | peer-many | review | blocked | success | visible | copied | manual | replacement | replaced | replace-failed | checking | check-failed | used | consumed | near | setup | another | private | first-waiting | first-success | confirm | mini | pro | cedar | duplicate | uncertain | idle | backlog | claim | long | missing-title | missing-description | blank-description | blank-title | preview | multiline | translated | trimmed | permission | discard | none | incomplete | restored | matched | unmatched | offline-target | lost-response | first-line | api | foreign | no-prompts | shared | policy | edited | moved | sharing | retry | retrying | inspect | sending-offline | submitted | version-changed | ready | test | whitespace | report | pin | unavailable | mismatch | permissions | different | pin-prompt | eligible | retry-share | retry-version | retry-pin | refresh | refresh-failed | refreshed | updated | withdrawn | mixed | connection | board-24 | board-25 | saved | saved-studio | saved-mini | saved-air | saved-pro | already | changed | unpinned | saved-offline | disallowed | collapsed | saved-target | new-removed | new-offline | claimed | issued | issued-24 | issued-35 | issued-first | issued-offline | issued-shared | issued-any | issued-api | job | job-studio | job-air | job-mini | job-pro | job-first | job-recovered | job-shared | job-waiting | job-another | flow | flow-studio | flow-air | flow-mini | flow-pro | flow-test | flow-report | flow-updated | flow-recovered | flow-shared | flow-another | flow-large | accepted | running | queued | board-23 | board-26 | board-27 | board-28 | board-29 | board-30 | board-31 | board-32 | board-33 | board-34 | wait | missing-queue | missing-start | no-reason | instant | uncertain-job | refused | truncated | no-answer | failed-run | partial | parallel | interrupted | restart | reconciled | missing-executor | remote | retired | same-time | repeat | event | clear | issues | long-id | recovered | before-start | before-finish | archive | receipt | progress | wait-gap | requeued | cancelled-wait | fresh-wait | wait-cutoff | reason-mismatch | reason-verified | wrong-run | old-reason | private-reason | new-reason | open-queue | open-block | outage-wait | missing-span | no-start | longest | queue-tie | wait-finished | empty-wait | wait-split | waiting-cycle | near-start | first-start | finish-cycle | future | added | resized | configure | table | list | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Choose a board (`boards`) | [✅](dialogs/boards/default.html) | [✅](dialogs/boards/busy.html) | [✅](dialogs/boards/invalid.html) | [✅](dialogs/boards/failed.html) | [✅](dialogs/boards/empty.html) | [✅](dialogs/boards/scroll.html) | [✅](dialogs/boards/no-results.html) | [✅](dialogs/boards/blank.html) | [✅](dialogs/boards/limit.html) | [✅](dialogs/boards/loading.html) | [✅](dialogs/boards/error.html) | [✅](dialogs/boards/filtered.html) | [✅](dialogs/boards/valid.html) | [✅](dialogs/boards/edge.html) | [✅](dialogs/boards/conflict.html) | [✅](dialogs/boards/local.html) | [✅](dialogs/boards/selected.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-006` |
| Manage machines (`machines`) | [✅](dialogs/machines/default.html) | [✅](dialogs/machines/busy.html) | [✅](dialogs/machines/invalid.html) | [✅](dialogs/machines/failed.html) | [✅](dialogs/machines/empty.html) | [✅](dialogs/machines/scroll.html) |  |  |  |  |  |  |  |  |  | [✅](dialogs/machines/local.html) |  | [✅](dialogs/machines/first.html) | [✅](dialogs/machines/paired.html) | [✅](dialogs/machines/duplicates.html) | [✅](dialogs/machines/renamed.html) | [✅](dialogs/machines/search.html) | [✅](dialogs/machines/no-match.html) | [✅](dialogs/machines/attention.html) | [✅](dialogs/machines/claiming.html) | [✅](dialogs/machines/offline.html) | [✅](dialogs/machines/available.html) | [✅](dialogs/machines/workflows.html) | [✅](dialogs/machines/disabled.html) | [✅](dialogs/machines/stale.html) | [✅](dialogs/machines/refreshing.html) | [✅](dialogs/machines/disconnected.html) | [✅](dialogs/machines/names.html) | [✅](dialogs/machines/peers.html) | [✅](dialogs/machines/claims.html) | [✅](dialogs/machines/enrolled.html) | [✅](dialogs/machines/waiting.html) | [✅](dialogs/machines/duplicate-pair.html) | [✅](dialogs/machines/removed.html) | [✅](dialogs/machines/removed-air.html) | [✅](dialogs/machines/removed-mini.html) | [✅](dialogs/machines/removed-pro.html) | [✅](dialogs/machines/removed-cedar.html) | [✅](dialogs/machines/last-removed.html) | [✅](dialogs/machines/denied.html) | [✅](dialogs/machines/second.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-006`, `L2-010` |
| Machine details (`machine`) | [✅](dialogs/machine/default.html) | [✅](dialogs/machine/busy.html) | ➖ | [✅](dialogs/machine/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/machine/first.html) |  |  | [✅](dialogs/machine/renamed.html) |  |  |  |  | [✅](dialogs/machine/offline.html) |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/machine/removed.html) |  |  |  |  |  |  |  | [✅](dialogs/machine/unreachable.html) | [✅](dialogs/machine/air.html) | [✅](dialogs/machine/unknown.html) | [✅](dialogs/machine/boundary.html) | [✅](dialogs/machine/expired.html) | [✅](dialogs/machine/new.html) | [✅](dialogs/machine/workflow-only.html) | [✅](dialogs/machine/no-work.html) | [✅](dialogs/machine/prompt-only.html) | [✅](dialogs/machine/pinned.html) | [✅](dialogs/machine/retained.html) | [✅](dialogs/machine/multiple.html) | [✅](dialogs/machine/same-name.html) | [✅](dialogs/machine/name.html) | [✅](dialogs/machine/discovery-missing.html) | [✅](dialogs/machine/discovery-empty.html) | [✅](dialogs/machine/peer-list.html) | [✅](dialogs/machine/peer-offline.html) | [✅](dialogs/machine/peer-paused.html) | [✅](dialogs/machine/peer-full.html) | [✅](dialogs/machine/peer-suspect.html) | [✅](dialogs/machine/peer-incompatible.html) | [✅](dialogs/machine/peer-unreachable.html) | [✅](dialogs/machine/peer-duplicates.html) | [✅](dialogs/machine/peer-long.html) | [✅](dialogs/machine/peer-cpu.html) | [✅](dialogs/machine/peer-second.html) | [✅](dialogs/machine/peer-many.html) | [✅](dialogs/machine/review.html) | [✅](dialogs/machine/blocked.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-002`, `L2-005`, `L2-006`, `L2-010` |
| Pair machine (`pair`) | [✅](dialogs/pair/default.html) | [✅](dialogs/pair/busy.html) | [✅](dialogs/pair/invalid.html) | [✅](dialogs/pair/failed.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/pair/local.html) |  | [✅](dialogs/pair/first.html) |  |  |  |  |  |  |  | [✅](dialogs/pair/offline.html) |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/pair/waiting.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/pair/expired.html) | [✅](dialogs/pair/new.html) |  |  |  |  |  |  | [✅](dialogs/pair/same-name.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/pair/blocked.html) | [✅](dialogs/pair/success.html) | [✅](dialogs/pair/visible.html) | [✅](dialogs/pair/copied.html) | [✅](dialogs/pair/manual.html) | [✅](dialogs/pair/replacement.html) | [✅](dialogs/pair/replaced.html) | [✅](dialogs/pair/replace-failed.html) | [✅](dialogs/pair/checking.html) | [✅](dialogs/pair/check-failed.html) | [✅](dialogs/pair/used.html) | [✅](dialogs/pair/consumed.html) | [✅](dialogs/pair/near.html) | [✅](dialogs/pair/setup.html) | [✅](dialogs/pair/another.html) | [✅](dialogs/pair/private.html) | [✅](dialogs/pair/first-waiting.html) | [✅](dialogs/pair/first-success.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-006` |
| Revoke access (`remove`) | [✅](dialogs/remove/default.html) | [✅](dialogs/remove/busy.html) | [✅](dialogs/remove/invalid.html) | [✅](dialogs/remove/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/remove/first.html) |  |  | [✅](dialogs/remove/renamed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/remove/removed.html) |  |  |  |  |  |  |  |  | [✅](dialogs/remove/air.html) |  |  |  |  |  |  |  |  | [✅](dialogs/remove/retained.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/remove/blocked.html) | [✅](dialogs/remove/success.html) |  |  |  |  | [✅](dialogs/remove/replaced.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/remove/confirm.html) | [✅](dialogs/remove/mini.html) | [✅](dialogs/remove/pro.html) | [✅](dialogs/remove/cedar.html) | [✅](dialogs/remove/duplicate.html) | [✅](dialogs/remove/uncertain.html) | [✅](dialogs/remove/idle.html) | [✅](dialogs/remove/backlog.html) | [✅](dialogs/remove/claim.html) | [✅](dialogs/remove/long.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-006` |
| New issue (`issue`) | [✅](dialogs/issue/default.html) | [✅](dialogs/issue/busy.html) | [✅](dialogs/issue/invalid.html) | [✅](dialogs/issue/failed.html) |  |  |  |  |  |  |  |  | [✅](dialogs/issue/valid.html) |  |  | [✅](dialogs/issue/local.html) |  | [✅](dialogs/issue/first.html) |  |  |  |  |  |  |  | [✅](dialogs/issue/offline.html) |  |  |  |  |  | [✅](dialogs/issue/disconnected.html) |  |  |  |  |  |  | [✅](dialogs/issue/removed.html) |  |  |  |  |  |  |  | [✅](dialogs/issue/unreachable.html) |  |  |  |  |  |  |  |  | [✅](dialogs/issue/pinned.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/issue/success.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/issue/duplicate.html) | [✅](dialogs/issue/uncertain.html) |  |  |  | [✅](dialogs/issue/long.html) | [✅](dialogs/issue/missing-title.html) | [✅](dialogs/issue/missing-description.html) | [✅](dialogs/issue/blank-description.html) | [✅](dialogs/issue/blank-title.html) | [✅](dialogs/issue/preview.html) | [✅](dialogs/issue/multiline.html) | [✅](dialogs/issue/translated.html) | [✅](dialogs/issue/trimmed.html) | [✅](dialogs/issue/permission.html) | [✅](dialogs/issue/discard.html) | [✅](dialogs/issue/none.html) | [✅](dialogs/issue/incomplete.html) | [✅](dialogs/issue/restored.html) | [✅](dialogs/issue/matched.html) | [✅](dialogs/issue/unmatched.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-004`, `L2-006` |
| New job (`job`) | [✅](dialogs/job/default.html) | [✅](dialogs/job/busy.html) | [✅](dialogs/job/invalid.html) | [✅](dialogs/job/failed.html) |  |  |  |  |  |  |  |  | [✅](dialogs/job/valid.html) |  | [✅](dialogs/job/conflict.html) | [✅](dialogs/job/local.html) |  | [✅](dialogs/job/first.html) |  |  | [✅](dialogs/job/renamed.html) |  |  |  |  | [✅](dialogs/job/offline.html) |  |  |  |  | [✅](dialogs/job/refreshing.html) | [✅](dialogs/job/disconnected.html) |  |  |  |  |  |  | [✅](dialogs/job/removed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/job/pinned.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/job/another.html) | [✅](dialogs/job/private.html) |  |  |  |  |  |  | [✅](dialogs/job/duplicate.html) |  |  |  |  | [✅](dialogs/job/long.html) |  |  |  |  | [✅](dialogs/job/preview.html) | [✅](dialogs/job/multiline.html) | [✅](dialogs/job/translated.html) |  | [✅](dialogs/job/permission.html) | [✅](dialogs/job/discard.html) |  |  | [✅](dialogs/job/restored.html) |  |  | [✅](dialogs/job/offline-target.html) | [✅](dialogs/job/lost-response.html) | [✅](dialogs/job/first-line.html) | [✅](dialogs/job/api.html) | [✅](dialogs/job/foreign.html) | [✅](dialogs/job/no-prompts.html) | [✅](dialogs/job/shared.html) | [✅](dialogs/job/policy.html) | [✅](dialogs/job/edited.html) | [✅](dialogs/job/moved.html) | [✅](dialogs/job/sharing.html) | [✅](dialogs/job/retry.html) | [✅](dialogs/job/retrying.html) | [✅](dialogs/job/inspect.html) | [✅](dialogs/job/sending-offline.html) | [✅](dialogs/job/submitted.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-006` |
| Run workflow (`workflow`) | [✅](dialogs/workflow/default.html) | [✅](dialogs/workflow/busy.html) | [✅](dialogs/workflow/invalid.html) | [✅](dialogs/workflow/failed.html) | [✅](dialogs/workflow/empty.html) | [✅](dialogs/workflow/scroll.html) |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/conflict.html) | [✅](dialogs/workflow/local.html) |  |  |  |  | [✅](dialogs/workflow/renamed.html) |  |  |  |  | [✅](dialogs/workflow/offline.html) |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/removed.html) |  |  |  |  |  | [✅](dialogs/workflow/denied.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/review.html) |  |  |  |  |  | [✅](dialogs/workflow/replacement.html) |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/another.html) |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/long.html) |  |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/discard.html) |  |  |  |  |  | [✅](dialogs/workflow/offline-target.html) | [✅](dialogs/workflow/lost-response.html) |  |  |  |  | [✅](dialogs/workflow/shared.html) |  | [✅](dialogs/workflow/edited.html) |  |  | [✅](dialogs/workflow/retry.html) | [✅](dialogs/workflow/retrying.html) |  |  |  | [✅](dialogs/workflow/version-changed.html) | [✅](dialogs/workflow/ready.html) | [✅](dialogs/workflow/test.html) | [✅](dialogs/workflow/whitespace.html) | [✅](dialogs/workflow/report.html) | [✅](dialogs/workflow/pin.html) | [✅](dialogs/workflow/unavailable.html) | [✅](dialogs/workflow/mismatch.html) | [✅](dialogs/workflow/permissions.html) | [✅](dialogs/workflow/different.html) | [✅](dialogs/workflow/pin-prompt.html) | [✅](dialogs/workflow/eligible.html) | [✅](dialogs/workflow/retry-share.html) | [✅](dialogs/workflow/retry-version.html) | [✅](dialogs/workflow/retry-pin.html) | [✅](dialogs/workflow/refresh.html) | [✅](dialogs/workflow/refresh-failed.html) | [✅](dialogs/workflow/refreshed.html) | [✅](dialogs/workflow/updated.html) | [✅](dialogs/workflow/withdrawn.html) | [✅](dialogs/workflow/mixed.html) | [✅](dialogs/workflow/connection.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-006` |
| Move to Ready (`detail`) | [✅](dialogs/detail/default.html) | [✅](dialogs/detail/busy.html) | [✅](dialogs/detail/invalid.html) | [✅](dialogs/detail/failed.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/detail/local.html) |  | [✅](dialogs/detail/first.html) |  |  | [✅](dialogs/detail/renamed.html) |  |  |  |  |  |  |  |  | [✅](dialogs/detail/stale.html) |  | [✅](dialogs/detail/disconnected.html) |  |  |  |  |  |  | [✅](dialogs/detail/removed.html) |  |  |  |  |  |  |  | [✅](dialogs/detail/unreachable.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/detail/uncertain.html) |  |  |  | [✅](dialogs/detail/long.html) |  |  |  |  |  |  | [✅](dialogs/detail/translated.html) |  | [✅](dialogs/detail/permission.html) |  |  |  | [✅](dialogs/detail/restored.html) |  |  | [✅](dialogs/detail/offline-target.html) |  |  |  | [✅](dialogs/detail/foreign.html) |  | [✅](dialogs/detail/shared.html) | [✅](dialogs/detail/policy.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/detail/unavailable.html) |  |  |  |  |  |  |  |  | [✅](dialogs/detail/refresh.html) |  |  |  |  |  |  | [✅](dialogs/detail/board-24.html) | [✅](dialogs/detail/board-25.html) | [✅](dialogs/detail/saved.html) | [✅](dialogs/detail/saved-studio.html) | [✅](dialogs/detail/saved-mini.html) | [✅](dialogs/detail/saved-air.html) | [✅](dialogs/detail/saved-pro.html) | [✅](dialogs/detail/already.html) | [✅](dialogs/detail/changed.html) | [✅](dialogs/detail/unpinned.html) | [✅](dialogs/detail/saved-offline.html) | [✅](dialogs/detail/disallowed.html) | [✅](dialogs/detail/collapsed.html) | [✅](dialogs/detail/saved-target.html) | [✅](dialogs/detail/new-removed.html) | [✅](dialogs/detail/new-offline.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-006` |
| Command receipt (`receipt`) | [✅](dialogs/receipt/default.html) | [✅](dialogs/receipt/busy.html) | ➖ | [✅](dialogs/receipt/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/receipt/uncertain.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/receipt/ready.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/receipt/claimed.html) | [✅](dialogs/receipt/issued.html) | [✅](dialogs/receipt/issued-24.html) | [✅](dialogs/receipt/issued-35.html) | [✅](dialogs/receipt/issued-first.html) | [✅](dialogs/receipt/issued-offline.html) | [✅](dialogs/receipt/issued-shared.html) | [✅](dialogs/receipt/issued-any.html) | [✅](dialogs/receipt/issued-api.html) | [✅](dialogs/receipt/job.html) | [✅](dialogs/receipt/job-studio.html) | [✅](dialogs/receipt/job-air.html) | [✅](dialogs/receipt/job-mini.html) | [✅](dialogs/receipt/job-pro.html) | [✅](dialogs/receipt/job-first.html) | [✅](dialogs/receipt/job-recovered.html) | [✅](dialogs/receipt/job-shared.html) | [✅](dialogs/receipt/job-waiting.html) | [✅](dialogs/receipt/job-another.html) | [✅](dialogs/receipt/flow.html) | [✅](dialogs/receipt/flow-studio.html) | [✅](dialogs/receipt/flow-air.html) | [✅](dialogs/receipt/flow-mini.html) | [✅](dialogs/receipt/flow-pro.html) | [✅](dialogs/receipt/flow-test.html) | [✅](dialogs/receipt/flow-report.html) | [✅](dialogs/receipt/flow-updated.html) | [✅](dialogs/receipt/flow-recovered.html) | [✅](dialogs/receipt/flow-shared.html) | [✅](dialogs/receipt/flow-another.html) | [✅](dialogs/receipt/flow-large.html) | [✅](dialogs/receipt/accepted.html) | [✅](dialogs/receipt/running.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-010` |
| Run details (`result`) | [✅](dialogs/result/default.html) | [✅](dialogs/result/busy.html) | [✅](dialogs/result/invalid.html) | [✅](dialogs/result/failed.html) |  | [✅](dialogs/result/scroll.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/renamed.html) |  |  |  |  |  |  |  |  | [✅](dialogs/result/stale.html) |  |  |  |  |  |  | [✅](dialogs/result/waiting.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/multiple.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/blocked.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/private.html) |  |  |  |  |  |  |  | [✅](dialogs/result/uncertain.html) |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/translated.html) |  | [✅](dialogs/result/permission.html) |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/shared.html) | [✅](dialogs/result/policy.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/job.html) |  |  | [✅](dialogs/result/job-mini.html) |  | [✅](dialogs/result/job-first.html) |  |  |  | [✅](dialogs/result/job-another.html) | [✅](dialogs/result/flow.html) |  |  | [✅](dialogs/result/flow-mini.html) | [✅](dialogs/result/flow-pro.html) | [✅](dialogs/result/flow-test.html) | [✅](dialogs/result/flow-report.html) | [✅](dialogs/result/flow-updated.html) |  |  | [✅](dialogs/result/flow-another.html) | [✅](dialogs/result/flow-large.html) |  | [✅](dialogs/result/running.html) | [✅](dialogs/result/queued.html) | [✅](dialogs/result/board-23.html) | [✅](dialogs/result/board-26.html) | [✅](dialogs/result/board-27.html) | [✅](dialogs/result/board-28.html) | [✅](dialogs/result/board-29.html) | [✅](dialogs/result/board-30.html) | [✅](dialogs/result/board-31.html) | [✅](dialogs/result/board-32.html) | [✅](dialogs/result/board-33.html) | [✅](dialogs/result/board-34.html) | [✅](dialogs/result/wait.html) | [✅](dialogs/result/missing-queue.html) | [✅](dialogs/result/missing-start.html) | [✅](dialogs/result/no-reason.html) | [✅](dialogs/result/instant.html) | [✅](dialogs/result/uncertain-job.html) | [✅](dialogs/result/refused.html) | [✅](dialogs/result/truncated.html) | [✅](dialogs/result/no-answer.html) | [✅](dialogs/result/failed-run.html) | [✅](dialogs/result/partial.html) | [✅](dialogs/result/parallel.html) | [✅](dialogs/result/interrupted.html) | [✅](dialogs/result/restart.html) | [✅](dialogs/result/reconciled.html) | [✅](dialogs/result/missing-executor.html) | [✅](dialogs/result/remote.html) | [✅](dialogs/result/retired.html) | [✅](dialogs/result/same-time.html) | [✅](dialogs/result/repeat.html) | [✅](dialogs/result/event.html) | [✅](dialogs/result/clear.html) | [✅](dialogs/result/issues.html) | [✅](dialogs/result/long-id.html) | [✅](dialogs/result/recovered.html) | [✅](dialogs/result/before-start.html) | [✅](dialogs/result/before-finish.html) | [✅](dialogs/result/archive.html) | [✅](dialogs/result/receipt.html) | [✅](dialogs/result/progress.html) | [✅](dialogs/result/wait-gap.html) | [✅](dialogs/result/requeued.html) | [✅](dialogs/result/cancelled-wait.html) | [✅](dialogs/result/fresh-wait.html) | [✅](dialogs/result/wait-cutoff.html) | [✅](dialogs/result/reason-mismatch.html) | [✅](dialogs/result/reason-verified.html) | [✅](dialogs/result/wrong-run.html) | [✅](dialogs/result/old-reason.html) | [✅](dialogs/result/private-reason.html) | [✅](dialogs/result/new-reason.html) | [✅](dialogs/result/open-queue.html) | [✅](dialogs/result/open-block.html) | [✅](dialogs/result/outage-wait.html) | [✅](dialogs/result/missing-span.html) | [✅](dialogs/result/no-start.html) | [✅](dialogs/result/longest.html) | [✅](dialogs/result/queue-tie.html) | [✅](dialogs/result/wait-finished.html) | [✅](dialogs/result/empty-wait.html) | [✅](dialogs/result/wait-split.html) | [✅](dialogs/result/waiting-cycle.html) | [✅](dialogs/result/near-start.html) | [✅](dialogs/result/first-start.html) | [✅](dialogs/result/finish-cycle.html) |  |  |  |  |  |  | `L2-003`, `L2-005`, `L2-006`, `L2-010`, `L2-011`, `L2-013`, `L2-015` |
| Review interval (`interval`) | [✅](dialogs/interval/default.html) | [✅](dialogs/interval/busy.html) | [✅](dialogs/interval/invalid.html) | [✅](dialogs/interval/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/interval/future.html) |  |  |  |  |  | `L2-006`, `L2-012`, `L2-013`, `L2-019` |
| Edit layout (`layout`) | [✅](dialogs/layout/default.html) | [✅](dialogs/layout/busy.html) | [✅](dialogs/layout/invalid.html) | [✅](dialogs/layout/failed.html) |  | [✅](dialogs/layout/scroll.html) |  |  | [✅](dialogs/layout/limit.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/removed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/review.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/duplicate.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/moved.html) |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/unavailable.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/added.html) | [✅](dialogs/layout/resized.html) | [✅](dialogs/layout/configure.html) | [✅](dialogs/layout/table.html) | [✅](dialogs/layout/list.html) | `L2-006`, `L2-011`, `L2-016`, `L2-017`, `L2-018` |

### Notifications

| Screen | info | success | warning | danger | stacked | with-action | accepted | conflict | complete | stopped | confirmed | failure | pinned | persistent | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Board feedback (`feedback`) | [✅](notifications/feedback/info.html) | [✅](notifications/feedback/success.html) | [✅](notifications/feedback/warning.html) | [✅](notifications/feedback/danger.html) | [✅](notifications/feedback/stacked.html) | [✅](notifications/feedback/with-action.html) | [✅](notifications/feedback/accepted.html) | [✅](notifications/feedback/conflict.html) | [✅](notifications/feedback/complete.html) | [✅](notifications/feedback/stopped.html) | [✅](notifications/feedback/confirmed.html) | [✅](notifications/feedback/failure.html) | [✅](notifications/feedback/pinned.html) |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-011`, `L2-015` |
| Connection banner (`connection`) | [✅](notifications/connection/info.html) | [✅](notifications/connection/success.html) | [✅](notifications/connection/warning.html) | [✅](notifications/connection/danger.html) |  | [✅](notifications/connection/with-action.html) |  |  |  |  |  |  |  | [✅](notifications/connection/persistent.html) | `L2-004`, `L2-006`, `L2-008`, `L2-009`, `L2-010`, `L2-011`, `L2-012`, `L2-014`, `L2-015` |
| Layout feedback (`layout-feedback`) | [✅](notifications/layout-feedback/info.html) | [✅](notifications/layout-feedback/success.html) | [✅](notifications/layout-feedback/warning.html) | [✅](notifications/layout-feedback/danger.html) |  | [✅](notifications/layout-feedback/with-action.html) |  |  |  |  |  |  |  |  | `L2-006`, `L2-016`, `L2-017`, `L2-018` |

<!-- coverage:end -->
