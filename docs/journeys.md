# User journeys by value

| Rank | Area | Journey | Owner action and outcome | Completion % | Effort (days) | Requirements |
| ---: | --- | --- | --- | ---: | ---: | --- |
| 1 | J01 · Dispatch | Run a new job | Submit a standalone prompt directly to Ready and recover the same receipt after a lost response. | 0% | 1.5 | L2-001, L2-004, L2-006 |
| 2 | J01 · Dispatch | Run a workflow | Check the target’s advertised version, refresh changed choices and supply required inputs before running. | 0% | 2 | L2-001, L2-005 |
| 3 | J01 · Dispatch | Run work through local Tutti | Have the claiming connector poll outbound and submit approved jobs to its own `https://tutti.local` instance. | 0% | 3 | L2-002, L2-005 |
| 4 | J02 · Monitoring and review | Follow a command | Select Follow run on the receipt. Distinguish the claim, queued jobs, execution machine and final outcome. | 0% | 2 | L2-001, L2-003, L2-005, L2-011 |
| 5 | J01 · Dispatch | Check run results | Read the ordered run history, outcome and local references. Share answer text only when local policy permits it. | 0% | 2 | L2-003, L2-005, L2-015 |
| 6 | J02 · Monitoring and review | Track live job counts | Compare active and waiting jobs as updates arrive. Count each job once and keep late observations in history. | 0% | 3 | L2-009, L2-010, L2-015 |
| 7 | J01 · Dispatch | Recover interrupted work | Recover a lost claim or resume a known job without submitting it twice. Inspect uncertain submissions before retrying. | 0% | 2.5 | L2-003, L2-005 |
| 8 | J02 · Monitoring and review | Isolate faults | Filter Events to failures and interruptions without changing counts. Open a fault at the affected run and time. | 0% | 1 | L2-011 |
| 9 | J02 · Monitoring and review | Investigate a delay | Open Run details from Events, compare waiting reasons and durations with Job counts in Chart and Table, then clear the run filter. | 0% | 2 | L2-010, L2-011 |
| 10 | J02 · Monitoring and review | Check a target | Compare last contact with local Tutti availability, capabilities and outstanding claims. Filter the dashboard by machine. | 0% | 1.5 | L2-005, L2-010, L2-011 |
| 11 | J01 · Dispatch | Save a new issue | Enter a title and description on Board and save the draft to Backlog without starting work. | 0% | 1 | L2-001 |
| 12 | J01 · Dispatch | Move an issue to Ready | Open a draft, confirm its assignment and release it once as a prompt. | 0% | 1 | L2-001 |
| 13 | J02 · Monitoring and review | Review a run offline | Open Review telemetry after the machine disconnects. Inspect the archived run paused at completion. | 0% | 2 | L2-012, L2-013, L2-015 |
| 14 | J01 · Dispatch | Choose Any eligible | Leave work unpinned so exactly one eligible connector claims it, even when machines poll together. | 0% | 2 | L2-002, L2-004 |
| 15 | J01 · Dispatch | Pin a machine | Select a machine by name and keep its assignment through renames or offline periods. | 0% | 1 | L2-002 |
| 16 | J02 · Monitoring and review | Inspect historical values | Compare chart and table values at the playhead. Distinguish stale samples, missing data and gaps from query errors. | 0% | 2.5 | L2-012, L2-014 |
| 17 | J02 · Monitoring and review | Reconnect Live | Check the last update time and retry a lost connection. Resume without duplicate events or commands against stale targets. | 0% | 2.5 | L2-009, L2-014, L2-015 |
| 18 | J01 · Dispatch | Pair a machine | Generate a one-time code, replace it if needed and confirm the machine appears after pairing. | 0% | 1.5 | L2-004 |
| 19 | J01 · Dispatch | Limit machine permissions | Choose which prompts and workflows the connector advertises and accepts. | 0% | 1.5 | L2-002, L2-005 |
| 20 | J02 · Monitoring and review | Replay events | Play, pause, change speed, enter a time, step between events or jump to a fault without sending commands. | 0% | 2.5 | L2-006, L2-013 |
| 21 | J01 · Dispatch | Sign in remotely | Sign in, regain access after session expiry and sign out to clear private data. | 0% | 2 | L2-004, L2-008 |
| 22 | J01 · Dispatch | Revoke machine access | Confirm revocation to stop further claims and reports while preserving history and pinned assignments. | 0% | 1 | L2-004 |
| 23 | J02 · Monitoring and review | Return to live | Restore the previous selection. Retry a failed refresh and wait for live updates and current targets before submitting work. | 0% | 1.5 | L2-013, L2-014 |
| 24 | J02 · Monitoring and review | Choose a review interval | Select a machine or run and UTC start and end times. Keep the previous interval if validation fails. | 0% | 1.5 | L2-012, L2-014 |
| 25 | J01 · Dispatch | Manage work across devices | Navigate lanes and dialogs by keyboard or touch and switch themes without losing entered values. | 0% | 2 | L2-006 |
| 26 | J01 · Dispatch | Choose a board | Create or select a private board and open Live with only that board’s data. | 0% | 1.5 | L2-004, L2-006 |
| 27 | J01 · Dispatch | Set up Mission Control | Start the private HTTPS site alongside local Tutti and recover saved boards after a restart. | 0% | 2 | L2-007 |
| 28 | J02 · Monitoring and review | Set up Live | Select a board, machine and time range. Save visible tiles, chart preferences and event filters in Dashboard layout. | 0% | 2 | L2-006, L2-011 |
| 29 | J01 · Dispatch | Stay signed in locally | Open the trusted local site without a password, including after a restart. | 0% | 1 | L2-008 |
