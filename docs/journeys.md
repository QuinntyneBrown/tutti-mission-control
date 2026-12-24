

| Rank | Area | Journey | Owner action and outcome | Completion % | Effort (days) | Requirements |
| ---: | --- | --- | --- | ---: | ---: | --- |
| 1 | J01 · Dispatch | Run a new job | Submit a standalone prompt directly to Ready and recover the same receipt after a lost response. | 100% | 4 | L2-001, L2-004, L2-006 |
| 2 | J01 · Dispatch | Run a workflow | Check the target’s advertised version, refresh changed choices and supply required inputs before running. | 100% | 2 | L2-001, L2-005 |
| 3 | J01 · Dispatch | Run work through local Tutti | Have the claiming connector poll outbound and submit approved jobs to its own `https://tutti.local` instance. | 100% | 3 | L2-002, L2-005 |
| 4 | J02 · Monitoring and review | Follow a command | Select Follow run on the receipt. Distinguish the claim, queued jobs, execution machine and final outcome. | 100% | 2 | L2-001, L2-003, L2-005, L2-011 |
| 5 | J01 · Dispatch | Check run results | Read the ordered run history, outcome and local references. Share answer text only when local policy permits it. | 100% | 2 | L2-003, L2-005, L2-015 |
| 6 | J02 · Monitoring and review | Track live job counts | Select a time range and compare active and waiting jobs. Late reports preserve the latest counts. | 100% | 3 | L2-009, L2-010, L2-015 |
| 7 | J02 · Monitoring and review | Compare telemetry tiles | Choose metrics independently for each chart, table or list via Card settings. Maximize one card and restore the 12-column grid without losing filters. | 100% | 2 | L2-011, L2-016, L2-017, L2-018 |
| 8 | J01 · Dispatch | Recover interrupted work | Recover a lost claim or resume a known job without submitting it twice. Inspect uncertain submissions before retrying. | 100% | 2.5 | L2-003, L2-005 |
| 9 | J02 · Monitoring and review | Isolate faults | Filter Events to failures and interruptions without changing counts. Open a fault at the affected run and time. | 100% | 1 | L2-011 |
| 10 | J02 · Monitoring and review | Investigate a delay | Open Run details from Events, compare waiting reasons and durations with Job counts in Chart and Table, then clear the run filter. | 100% | 2 | L2-010, L2-011 |
| 11 | J02 · Monitoring and review | Check a target | Compare last contact with local Tutti availability, capabilities and outstanding claims. Inspect factory history, CPU load and slots. Filter the dashboard by machine. | 100% | 7 | L2-005, L2-010, L2-011 |
| 12 | J01 · Dispatch | Save a new issue | Enter a title and description on Board and save the draft to Backlog without starting work. | 100% | 1 | L2-001 |
| 13 | J01 · Dispatch | Move an issue to Ready | Open a draft, confirm its assignment and release it once as a prompt. | 100% | 1 | L2-001 |
| 14 | J02 · Monitoring and review | Review a run offline | Open Review telemetry after the machine disconnects. Inspect the archived run paused at completion. | 100% | 2 | L2-012, L2-013, L2-015 |
| 15 | J01 · Dispatch | Choose Any eligible | Leave work unpinned so exactly one eligible connector claims it, even when machines poll together. | 100% | 2 | L2-002, L2-004 |
| 16 | J01 · Dispatch | Pin a machine | Select a machine by name and keep its assignment through renames or offline periods. | 100% | 1 | L2-002 |
| 17 | J02 · Monitoring and review | Inspect historical values | Set the playhead to a UTC time. Compare chart and table values and distinguish stale samples, gaps and missing data from query errors. | 100% | 2.5 | L2-012, L2-013, L2-014, L2-018 |
| 18 | J02 · Monitoring and review | Reconnect Live | Check the last update time and retry a lost connection. Resume without duplicate events or commands against stale targets. | 100% | 3 | L2-009, L2-014, L2-015 |
| 19 | J01 · Dispatch | Pair a machine | Verify private HTTPS, pair once and confirm machine identity before enabling work. | 100% | 5 | L2-004, L2-007 |
| 20 | J01 · Dispatch | Limit machine permissions | Choose which prompts and workflows the connector advertises and accepts. | 100% | 2 | L2-002, L2-005 |
| 21 | J02 · Monitoring and review | Replay events | Play in either direction, pause, change speed or jump between events and faults. Playback sends no commands. | 100% | 3 | L2-006, L2-013, L2-019 |
| 22 | J02 · Monitoring and review | Follow a change across intervals | Choose Continuous to follow events across time windows in either direction. If loading fails, retry from the last visible instant. | 100% | 2 | L2-014, L2-019 |
| 23 | J01 · Dispatch | Sign in remotely | Sign in, regain access after session expiry and sign out to clear private data. | 100% | 3 | L2-004, L2-008 |
| 24 | J01 · Dispatch | Revoke machine access | Confirm revocation to stop further claims and reports while preserving history and pinned assignments. | 100% | 1 | L2-004 |
| 25 | J02 · Monitoring and review | Return to live | Restore the previous selection. Retry a failed refresh and wait for live updates and current targets before submitting work. | 100% | 1.5 | L2-013, L2-014 |
| 26 | J02 · Monitoring and review | Choose a review interval | Select a machine or run and UTC start and end times. Keep the previous interval if validation fails. | 100% | 1.5 | L2-012, L2-014 |
| 27 | J01 · Dispatch | Manage work across devices | Navigate lanes and dialogs by keyboard or touch. Move and resize dashboard cards in place with keyboard arrows or Card settings without dragging. Switch themes without losing edits. | 100% | 2 | L2-006, L2-016 |
| 28 | J01 · Dispatch | Choose a board | Create or select a private board and open Live with only that board’s data. | 100% | 2 | L2-004, L2-006 |
| 29 | J01 · Dispatch | Set up Mission Control | Start the private HTTPS site alongside local Tutti and recover saved boards after a restart. | 100% | 2 | L2-007 |
| 30 | J02 · Monitoring and review | Arrange dashboard tiles | In Live or Review, enter in-place Edit mode on the 12-column guttered grid to add, move, resize, configure or delete inert cards. Save the layout and filters for this board or cancel the changes. | 100% | 3 | L2-006, L2-011, L2-016, L2-017 |
| 31 | J01 · Dispatch | Open Home locally | Open https://tutti-mission-control.local without a password, including after a restart. | 100% | 2 | L2-007, L2-008 |
| 32 | J02 · Monitoring and review | Show which reports contribute to each job count | Inspect Active and Waiting independently, including missing measurements and stale sources. Keep tracked jobs separate from numeric reports. | 100% | 2 | L2-010 AC13–15 |
| 33 | J02 · Monitoring and review | Reveal the selected failure at a shared instant | Select a particular delivery without losing a simultaneous event or mistaking a local job state for the command status. | 100% | 2 | L2-013 AC9–11 |
| 34 | J02 · Monitoring and review | Explain blocked and queued time for each job | Inspect each wait, its recorded boundaries and any matching reason. Identify missing evidence before attributing a delay to capacity. | 100% | 2 | L2-010 AC16–18 |
| 35 | J02 · Monitoring and review | Hold a dated Factory sample during inspection | Inspect an anonymous mark and return from its exact table row while new reports arrive. Keep recent outcomes distinct from the ledger. | 100% | 2 | L2-010 AC19–21 |
| 36 | J02 · Monitoring and review | Keep capacity with the chosen reporting machine | Keep the source selected when its report expires. Compare advertised slots, acceptance and known openings without adding independent ledgers. | 100% | 2 | L2-010 AC22–24 |
