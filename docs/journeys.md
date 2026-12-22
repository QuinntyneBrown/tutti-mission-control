# J01 — Dispatch work from a private board

| Name | Description | Completion % | Effort (days) |
| --- | --- | ---: | ---: |
| New Job | Send a standalone prompt straight to Ready. | 100% | 1 |
| Run Workflow | Provide required inputs and send the selected workflow straight to Ready. | 100% | 2 |
| New Issue | Save a title and description in Backlog without starting work. | 100% | 1 |
| Release an issue | Choose a machine and release a saved idea as a prompt. | 100% | 1 |
| Check run results | See the run status and read size-limited results. | 100% | 1.5 |
| Choose Any eligible | Let exactly one eligible machine atomically claim each Ready item. | 100% | 2 |
| Pin a machine | Pin the claimant by stable machine ID, even for offline machines. | 100% | 1 |
| Connect a machine | Authenticate the connector with a revocable machine token. | 100% | 1 |
| Receive work privately | Poll over outbound HTTPS while keeping Tutti’s owner API local. | 100% | 2 |
| Limit machine permissions | Set local allowlists to control which work the connector accepts. | 100% | 1 |
| Browse workflows | Choose from the last advertised catalog without exporting workflow definitions. | 100% | 1.5 |
| Run claimed work | Let Tutti’s factory schedule jobs independently of the claimant. | 100% | 1.5 |
| Sign in as owner | Sign in with a password on hosted boards and sign out when done. | 100% | 2 |
| Stay signed in locally | Open the private local HTTPS board without a password, including after restart. | 100% | 1 |
| Create a private board | Group issues, jobs, and workflow runs on an owner-only board. | 100% | 1 |
| Review run history | Trace past runs, claiming machines, and outcomes. | 100% | 1 |
| Recover after interruption | Resume tracking known runs without automatically requeuing interrupted work. | 100% | 1.5 |
| Review uncertain submissions | Inspect flagged submissions when the connector cannot confirm acceptance. | 100% | 1 |
| Revoke machine access | Revoke a machine token to block further authenticated polling. | 100% | 0.5 |
| Use boards on mobile | Manage the same private boards on phones and desktops. | 100% | 1.5 |
| Set up Mission Control | Start Mission Control with persistent board storage. | 100% | 1 |
| Share local HTTPS | Use the private board and connector alongside Tutti on the same computer. | 100% | 1 |

# J02 — Monitor work and review telemetry

| Step | Owner action and expected outcome | Requirements |
| --- | --- | --- |
| Check a target | Open Live and compare connector contact, local Tutti availability and claims by machine. | L2-005, L2-010, L2-011 |
| Follow a command | Check the workflow version and inputs, run it once and distinguish its receipt, claim, queued jobs and execution. | L2-001, L2-003, L2-005 |
| Investigate a delay | Select the run and compare its waiting reason with job counts and events. Reconnect without duplicate observations. | L2-009 through L2-011, L2-014 |
| Review offline | Open a completed run after the machine disconnects. Step through recorded events and inspect gaps without sending work. | L2-012, L2-013, L2-015 |
| Resume operations | Return to Live and wait for current target information before issuing another command. | L2-006, L2-013, L2-014 |
