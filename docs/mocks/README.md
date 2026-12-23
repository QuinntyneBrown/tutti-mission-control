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

The state selector in [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) exposes 96 named views. This gallery contains 216 states across 20 screens. Use these links to open a view without the gallery controls.

| Magic Patterns view | Static HTML |
| --- | --- |
| Live | [Dark](pages/live/default.html?theme=dark&chrome=0) · [Light](pages/live/default.html?theme=light&chrome=0) |
| Local owner | [Dark](pages/live/local.html?theme=dark&chrome=0) · [Light](pages/live/local.html?theme=light&chrome=0) |
| Loading | [Dark](pages/live/loading.html?theme=dark&chrome=0) · [Light](pages/live/loading.html?theme=light&chrome=0) |
| Missing | [Dark](pages/live/missing.html?theme=dark&chrome=0) · [Light](pages/live/missing.html?theme=light&chrome=0) |
| Error | [Dark](pages/live/error.html?theme=dark&chrome=0) · [Light](pages/live/error.html?theme=light&chrome=0) |
| Boards · Personal | [Dark](pages/live/empty.html?theme=dark&chrome=0) · [Light](pages/live/empty.html?theme=light&chrome=0) |
| Reconnecting | [Dark](pages/live/reconnecting.html?theme=dark&chrome=0) · [Light](pages/live/reconnecting.html?theme=light&chrome=0) |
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
| Review | [Dark](pages/review/default.html?theme=dark&chrome=0) · [Light](pages/review/default.html?theme=light&chrome=0) |
| Stale | [Dark](pages/review/stale.html?theme=dark&chrome=0) · [Light](pages/review/stale.html?theme=light&chrome=0) |
| Refresh failed | [Dark](pages/review/refresh-failed.html?theme=dark&chrome=0) · [Light](pages/review/refresh-failed.html?theme=light&chrome=0) |
| Work board | [Dark](pages/board/default.html?theme=dark&chrome=0) · [Light](pages/board/default.html?theme=light&chrome=0) |
| Empty board | [Dark](pages/board/empty.html?theme=dark&chrome=0) · [Light](pages/board/empty.html?theme=light&chrome=0) |
| First backlog | [Dark](pages/board/first.html?theme=dark&chrome=0) · [Light](pages/board/first.html?theme=light&chrome=0) |
| Private backlog | [Dark](pages/board/drafts.html?theme=dark&chrome=0) · [Light](pages/board/drafts.html?theme=light&chrome=0) |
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
| First machine | [Dark](dialogs/machines/first.html?theme=dark&chrome=0) · [Light](dialogs/machines/first.html?theme=light&chrome=0) |
| First paired machine | [Dark](dialogs/machines/paired.html?theme=dark&chrome=0) · [Light](dialogs/machines/paired.html?theme=light&chrome=0) |
| Machine details | [Dark](dialogs/machine/default.html?theme=dark&chrome=0) · [Light](dialogs/machine/default.html?theme=light&chrome=0) |
| Pair machine | [Dark](dialogs/pair/default.html?theme=dark&chrome=0) · [Light](dialogs/pair/default.html?theme=light&chrome=0) |
| First pairing | [Dark](dialogs/pair/first.html?theme=dark&chrome=0) · [Light](dialogs/pair/first.html?theme=light&chrome=0) |
| Revoke access | [Dark](dialogs/remove/default.html?theme=dark&chrome=0) · [Light](dialogs/remove/default.html?theme=light&chrome=0) |
| New issue | [Dark](dialogs/issue/default.html?theme=dark&chrome=0) · [Light](dialogs/issue/default.html?theme=light&chrome=0) |
| Invalid issue | [Dark](dialogs/issue/invalid.html?theme=dark&chrome=0) · [Light](dialogs/issue/invalid.html?theme=light&chrome=0) |
| First issue | [Dark](dialogs/issue/first.html?theme=dark&chrome=0) · [Light](dialogs/issue/first.html?theme=light&chrome=0) |
| New job | [Dark](dialogs/job/default.html?theme=dark&chrome=0) · [Light](dialogs/job/default.html?theme=light&chrome=0) |
| First job | [Dark](dialogs/job/first.html?theme=dark&chrome=0) · [Light](dialogs/job/first.html?theme=light&chrome=0) |
| Command | [Dark](dialogs/workflow/default.html?theme=dark&chrome=0) · [Light](dialogs/workflow/default.html?theme=light&chrome=0) |
| Offline target | [Dark](dialogs/workflow/offline-target.html?theme=dark&chrome=0) · [Light](dialogs/workflow/offline-target.html?theme=light&chrome=0) |
| Version changed | [Dark](dialogs/workflow/version-changed.html?theme=dark&chrome=0) · [Light](dialogs/workflow/version-changed.html?theme=light&chrome=0) |
| Lost response | [Dark](dialogs/workflow/lost-response.html?theme=dark&chrome=0) · [Light](dialogs/workflow/lost-response.html?theme=light&chrome=0) |
| Conflicting retry | [Dark](dialogs/workflow/conflict.html?theme=dark&chrome=0) · [Light](dialogs/workflow/conflict.html?theme=light&chrome=0) |
| No workflows yet | [Dark](dialogs/workflow/empty.html?theme=dark&chrome=0) · [Light](dialogs/workflow/empty.html?theme=light&chrome=0) |
| Release issue | [Dark](dialogs/detail/default.html?theme=dark&chrome=0) · [Light](dialogs/detail/default.html?theme=light&chrome=0) |
| First release | [Dark](dialogs/detail/first.html?theme=dark&chrome=0) · [Light](dialogs/detail/first.html?theme=light&chrome=0) |
| Receipt | [Dark](dialogs/receipt/default.html?theme=dark&chrome=0) · [Light](dialogs/receipt/default.html?theme=light&chrome=0) |
| Run details | [Dark](dialogs/result/default.html?theme=dark&chrome=0) · [Light](dialogs/result/default.html?theme=light&chrome=0) |
| Uncertain submission | [Dark](dialogs/result/uncertain.html?theme=dark&chrome=0) · [Light](dialogs/result/uncertain.html?theme=light&chrome=0) |
| Review interval | [Dark](dialogs/interval/default.html?theme=dark&chrome=0) · [Light](dialogs/interval/default.html?theme=light&chrome=0) |
| Layout | [Dark](dialogs/layout/default.html?theme=dark&chrome=0) · [Light](dialogs/layout/default.html?theme=light&chrome=0) |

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

| Screen | default | loading | empty | error | local | missing | partial | offline | reconnecting | forbidden | selected | machine | faults | table | no-results | maximized | custom | unavailable | chart | list | tall | edge | long | factory | factory-air | factory-empty | factory-no-results | factory-loading | factory-expired | factory-unavailable | factory-error | factory-failed | factory-partial | factory-capacity | factory-long | factory-disabled | factory-local | board-loading | board-failed | created | paired | unselected | drafts | stale | playing | reverse | continuous | buffering | buffer-failed | archive-start | current-time | refresh-failed | returning | first | invalid | submitting | expired | incorrect | interrupted | limited | signed-out | signing-out | logout-failed | restart | slow | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Live dashboard (`live`) | [✅](pages/live/default.html) | [✅](pages/live/loading.html) | [✅](pages/live/empty.html) | [✅](pages/live/error.html) | [✅](pages/live/local.html) | [✅](pages/live/missing.html) | [✅](pages/live/partial.html) | [✅](pages/live/offline.html) | [✅](pages/live/reconnecting.html) | [✅](pages/live/forbidden.html) | [✅](pages/live/selected.html) | [✅](pages/live/machine.html) | [✅](pages/live/faults.html) | [✅](pages/live/table.html) | [✅](pages/live/no-results.html) | [✅](pages/live/maximized.html) | [✅](pages/live/custom.html) | [✅](pages/live/unavailable.html) | [✅](pages/live/chart.html) | [✅](pages/live/list.html) | [✅](pages/live/tall.html) | [✅](pages/live/edge.html) | [✅](pages/live/long.html) | [✅](pages/live/factory.html) | [✅](pages/live/factory-air.html) | [✅](pages/live/factory-empty.html) | [✅](pages/live/factory-no-results.html) | [✅](pages/live/factory-loading.html) | [✅](pages/live/factory-expired.html) | [✅](pages/live/factory-unavailable.html) | [✅](pages/live/factory-error.html) | [✅](pages/live/factory-failed.html) | [✅](pages/live/factory-partial.html) | [✅](pages/live/factory-capacity.html) | [✅](pages/live/factory-long.html) | [✅](pages/live/factory-disabled.html) | [✅](pages/live/factory-local.html) | [✅](pages/live/board-loading.html) | [✅](pages/live/board-failed.html) | [✅](pages/live/created.html) | [✅](pages/live/paired.html) | [✅](pages/live/unselected.html) | [✅](pages/live/drafts.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-003`, `L2-005`, `L2-006`, `L2-008`, `L2-009`, `L2-010`, `L2-011`, `L2-014`, `L2-015`, `L2-016`, `L2-017`, `L2-018` |
| Review telemetry (`review`) | [✅](pages/review/default.html) | [✅](pages/review/loading.html) | [✅](pages/review/empty.html) | [✅](pages/review/error.html) |  | [✅](pages/review/missing.html) |  | [✅](pages/review/offline.html) |  |  |  |  |  | [✅](pages/review/table.html) | [✅](pages/review/no-results.html) | [✅](pages/review/maximized.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/review/stale.html) | [✅](pages/review/playing.html) | [✅](pages/review/reverse.html) | [✅](pages/review/continuous.html) | [✅](pages/review/buffering.html) | [✅](pages/review/buffer-failed.html) | [✅](pages/review/archive-start.html) | [✅](pages/review/current-time.html) | [✅](pages/review/refresh-failed.html) | [✅](pages/review/returning.html) |  |  |  |  |  |  |  |  |  |  |  |  | `L2-006`, `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-016`, `L2-018`, `L2-019` |
| Work board (`board`) | [✅](pages/board/default.html) | [✅](pages/board/loading.html) | [✅](pages/board/empty.html) | [✅](pages/board/error.html) | [✅](pages/board/local.html) |  |  | [✅](pages/board/offline.html) |  | [✅](pages/board/forbidden.html) | [✅](pages/board/selected.html) |  |  |  | [✅](pages/board/no-results.html) |  |  |  |  |  |  | [✅](pages/board/edge.html) | [✅](pages/board/long.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/board/drafts.html) |  |  |  |  |  |  |  |  |  |  | [✅](pages/board/first.html) |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-006`, `L2-008`, `L2-015` |
| Sign in (`login`) | [✅](pages/login/default.html) | [✅](pages/login/loading.html) | ➖ | [✅](pages/login/error.html) |  |  |  | [✅](pages/login/offline.html) | [✅](pages/login/reconnecting.html) | [✅](pages/login/forbidden.html) |  | [✅](pages/login/machine.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/login/invalid.html) | [✅](pages/login/submitting.html) | [✅](pages/login/expired.html) | [✅](pages/login/incorrect.html) | [✅](pages/login/interrupted.html) | [✅](pages/login/limited.html) | [✅](pages/login/signed-out.html) | [✅](pages/login/signing-out.html) | [✅](pages/login/logout-failed.html) | [✅](pages/login/restart.html) | [✅](pages/login/slow.html) | `L2-004`, `L2-006`, `L2-008`, `L2-015` |

### Dialogs

| Screen | default | busy | invalid | failed | empty | scroll | no-results | blank | limit | loading | error | filtered | valid | edge | conflict | local | selected | first | paired | offline | unreachable | expired | success | confirm | offline-target | lost-response | version-changed | claimed | ready | queued | running | uncertain | future | added | moved | resized | removed | unavailable | review | configure | table | list | duplicate | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Choose a board (`boards`) | [✅](dialogs/boards/default.html) | [✅](dialogs/boards/busy.html) | [✅](dialogs/boards/invalid.html) | [✅](dialogs/boards/failed.html) | [✅](dialogs/boards/empty.html) | [✅](dialogs/boards/scroll.html) | [✅](dialogs/boards/no-results.html) | [✅](dialogs/boards/blank.html) | [✅](dialogs/boards/limit.html) | [✅](dialogs/boards/loading.html) | [✅](dialogs/boards/error.html) | [✅](dialogs/boards/filtered.html) | [✅](dialogs/boards/valid.html) | [✅](dialogs/boards/edge.html) | [✅](dialogs/boards/conflict.html) | [✅](dialogs/boards/local.html) | [✅](dialogs/boards/selected.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-006` |
| Manage machines (`machines`) | [✅](dialogs/machines/default.html) | [✅](dialogs/machines/busy.html) | [✅](dialogs/machines/invalid.html) | [✅](dialogs/machines/failed.html) | [✅](dialogs/machines/empty.html) | [✅](dialogs/machines/scroll.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/machines/first.html) | [✅](dialogs/machines/paired.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-006`, `L2-010` |
| Machine details (`machine`) | [✅](dialogs/machine/default.html) | [✅](dialogs/machine/busy.html) | ➖ | [✅](dialogs/machine/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/machine/offline.html) | [✅](dialogs/machine/unreachable.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-002`, `L2-005`, `L2-006`, `L2-010` |
| Pair machine (`pair`) | [✅](dialogs/pair/default.html) | [✅](dialogs/pair/busy.html) | [✅](dialogs/pair/invalid.html) | [✅](dialogs/pair/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/pair/first.html) |  |  |  | [✅](dialogs/pair/expired.html) | [✅](dialogs/pair/success.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-006` |
| Revoke access (`remove`) | [✅](dialogs/remove/default.html) | [✅](dialogs/remove/busy.html) | [✅](dialogs/remove/invalid.html) | [✅](dialogs/remove/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/remove/confirm.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-006` |
| New issue (`issue`) | [✅](dialogs/issue/default.html) | [✅](dialogs/issue/busy.html) | [✅](dialogs/issue/invalid.html) | [✅](dialogs/issue/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/issue/first.html) |  |  |  |  | [✅](dialogs/issue/success.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-004`, `L2-006` |
| New job (`job`) | [✅](dialogs/job/default.html) | [✅](dialogs/job/busy.html) | [✅](dialogs/job/invalid.html) | [✅](dialogs/job/failed.html) |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/job/conflict.html) |  |  | [✅](dialogs/job/first.html) |  |  |  |  |  |  | [✅](dialogs/job/offline-target.html) | [✅](dialogs/job/lost-response.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-006` |
| Run workflow (`workflow`) | [✅](dialogs/workflow/default.html) | [✅](dialogs/workflow/busy.html) | [✅](dialogs/workflow/invalid.html) | [✅](dialogs/workflow/failed.html) | [✅](dialogs/workflow/empty.html) | [✅](dialogs/workflow/scroll.html) |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/conflict.html) |  |  |  |  |  |  |  |  |  | [✅](dialogs/workflow/offline-target.html) | [✅](dialogs/workflow/lost-response.html) | [✅](dialogs/workflow/version-changed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-006` |
| Move to Ready (`detail`) | [✅](dialogs/detail/default.html) | [✅](dialogs/detail/busy.html) | [✅](dialogs/detail/invalid.html) | [✅](dialogs/detail/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/detail/first.html) |  |  |  |  |  |  | [✅](dialogs/detail/offline-target.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-006` |
| Command receipt (`receipt`) | [✅](dialogs/receipt/default.html) | [✅](dialogs/receipt/busy.html) | ➖ | [✅](dialogs/receipt/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/receipt/claimed.html) | [✅](dialogs/receipt/ready.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-003`, `L2-004`, `L2-006` |
| Run details (`result`) | [✅](dialogs/result/default.html) | [✅](dialogs/result/busy.html) | [✅](dialogs/result/invalid.html) | [✅](dialogs/result/failed.html) |  | [✅](dialogs/result/scroll.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/result/queued.html) | [✅](dialogs/result/running.html) | [✅](dialogs/result/uncertain.html) |  |  |  |  |  |  |  |  |  |  |  | `L2-003`, `L2-005`, `L2-006`, `L2-010`, `L2-011`, `L2-015` |
| Review interval (`interval`) | [✅](dialogs/interval/default.html) | [✅](dialogs/interval/busy.html) | [✅](dialogs/interval/invalid.html) | [✅](dialogs/interval/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/interval/future.html) |  |  |  |  |  |  |  |  |  |  | `L2-006`, `L2-012`, `L2-013`, `L2-019` |
| Edit layout (`layout`) | [✅](dialogs/layout/default.html) | [✅](dialogs/layout/busy.html) | [✅](dialogs/layout/invalid.html) | [✅](dialogs/layout/failed.html) |  | [✅](dialogs/layout/scroll.html) |  |  | [✅](dialogs/layout/limit.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](dialogs/layout/added.html) | [✅](dialogs/layout/moved.html) | [✅](dialogs/layout/resized.html) | [✅](dialogs/layout/removed.html) | [✅](dialogs/layout/unavailable.html) | [✅](dialogs/layout/review.html) | [✅](dialogs/layout/configure.html) | [✅](dialogs/layout/table.html) | [✅](dialogs/layout/list.html) | [✅](dialogs/layout/duplicate.html) | `L2-006`, `L2-011`, `L2-016`, `L2-017`, `L2-018` |

### Notifications

| Screen | info | success | warning | danger | stacked | with-action | persistent | Requirements |
|---|---|---|---|---|---|---|---|---|
| Board feedback (`feedback`) | [✅](notifications/feedback/info.html) | [✅](notifications/feedback/success.html) | [✅](notifications/feedback/warning.html) | [✅](notifications/feedback/danger.html) | [✅](notifications/feedback/stacked.html) | [✅](notifications/feedback/with-action.html) |  | `L2-001`, `L2-003`, `L2-004`, `L2-006` |
| Connection banner (`connection`) | [✅](notifications/connection/info.html) | [✅](notifications/connection/success.html) | [✅](notifications/connection/warning.html) | [✅](notifications/connection/danger.html) |  | [✅](notifications/connection/with-action.html) | [✅](notifications/connection/persistent.html) | `L2-006`, `L2-010`, `L2-014`, `L2-015` |
| Layout feedback (`layout-feedback`) | [✅](notifications/layout-feedback/info.html) | [✅](notifications/layout-feedback/success.html) | [✅](notifications/layout-feedback/warning.html) | [✅](notifications/layout-feedback/danger.html) |  | [✅](notifications/layout-feedback/with-action.html) |  | `L2-006`, `L2-016`, `L2-017`, `L2-018` |

<!-- coverage:end -->
