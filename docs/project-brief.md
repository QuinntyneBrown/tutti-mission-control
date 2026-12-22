# Tutti Mission Control

The [canonical repository](https://github.com/QuinntyneBrown/tutti-mission-control) is public and uses `main`. Mission Control boards are private.

## Goals

- Let one owner capture ideas, authorize work on home machines and review results from a phone or desktop. Shared boards and team permissions are out of scope.
- Build a standalone, responsive web app with Node.js 24 and SQLite, separate from the Tutti UI and read-only Issues Viewer.
- Provide remote access over public HTTPS without a VPN or inbound home connection. Keep the Tutti owner API local.

## How work reaches home

Each machine’s connector polls Mission Control over outbound HTTPS using a revocable machine token. It advertises a stable ID, editable display name, workflow names and required inputs. Local allowlists govern what it advertises and executes. Workflow definitions never leave home.

**Ready** means authorized and awaiting a claim, even when every machine is offline. Assignment determines who may claim an issue. Tutti’s factory schedules individual jobs, even for a named assignment.

The connector waits for claim confirmation before passing a prompt or workflow inputs to local Tutti. It reports status and bounded results back to the original issue.

## Acceptance scenarios

| Owner action or event | Expected behavior |
| --- | --- |
| Open a board on a phone over mobile data. | Only the signed-in owner can browse issues or submit work. |
| Save 20 ideas through **New Issue**, each with a title and description. Release three. | All start in **Backlog**. Only the three explicitly released enter **Ready** as prompts. Machines cannot claim the other 17. |
| Enter a standalone prompt in **New Job** and tap **Run**. | A Job issue enters **Ready** immediately without a workflow, prior issue or second approval. |
| Open **Run Workflow** while all machines are offline. | The last advertised catalog shows required inputs. Missing values block submission. With all inputs supplied, **Run** immediately creates a **Ready** Workflow issue. |
| Assign a workflow to a sleeping machine by name. Rename it before it polls again. | The issue waits for that stable machine ID. Only that machine can claim it and start the workflow from its local definition. |
| Three machines race to claim a workflow under the default **Any eligible** assignment. Only two have it. | Mission Control rejects the machine lacking the workflow and atomically confirms exactly one eligible claim. Only the winner submits the work. |
| Revoke a machine token or request work outside a local allowlist. | Mission Control rejects the revoked token. The connector refuses disallowed work. |
| A machine disconnects after claiming an issue. | The claim stays recorded. Mission Control never automatically requeues the work. |
| Revisit the board after a run. | All three issue types share one board. Open the original issue to see assignment, claimant, status, history, outcome and bounded results. |

## Open choices

- How should Mission Control handle changed or missing workflows and input requirements on reconnect?
- Which states follow Ready? Should runs support live progress, detailed logs, agent questions, approvals or cancellation?
- How can the owner recover interrupted work or retry failures without duplicating actions?
- Should issues stay independent, link to Markdown issues or synchronize with a repository?
- How should the owner sign in, enroll or remove machines and set local allowlists?
- Which logs, files and results may leave home, what size limits apply and how long should Mission Control retain them?
