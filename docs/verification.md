# Verification

[027](issues/027-job-receipts.md) passed the [receipt acceptance test](../tests/job-receipts.test.mjs) with generated TypeScript and C# serializers. It exercises competing processes, restart, exact replay, conflict, malformed input and board isolation. The probe supplies a trusted board ID and does not test HTTP authentication.

## Historical Node implementation

Run `npm ci`, install Chromium using `npx playwright install chromium`, then run `npm test` and `npm run test:design`.

| Check | Evidence |
|---|---|
| Owner releases three of twenty ideas, freezes other work, saves offline assignments | tests/board.test.mjs |
| Two simultaneous claims, board separation, revocation, stale workflow and results | tests/board.test.mjs |
| Restricted catalog, real HTTP requests to a local Tutti test double, local session, restart and lost reply | tests/connector.test.mjs |
| Owner journeys at phone and desktop widths in Chromium | tests/web.test.mjs |
| Keyboard navigation, focus return and axe checks in two themes | tests/accessibility.test.mjs |
| HTTPS configuration, session cookie and issue viewer | tests/operation.test.mjs |
| Local routing, password sessions, local owner access, connector enrollment, host isolation and upstream failure | tests/local-gateway.test.mjs |
| Navigation and layout for mock and component pages | tools/design-check.mjs |

The automated suite uses isolated temporary databases. It does not require a running Tutti installation, production credentials or internet access once dependencies and the browser are installed.

The browser exercises 320px and 360px phone widths and a 1280px desktop, light and dark themes, multiline inputs and a lost response after Run. The retry test aborts the browser response after the server has stored a job. A second submission from the same form returns that job. The API repeats the check across a service restart.

A separate loopback TLS check used a temporary HTTPS proxy with certificate validation, the production cookie configuration and an actual local Tutti node. It verified the Software Development template's required and optional inputs, refusal to claim a Backlog item, and credential revocation. This check used no public deployment.

A second isolated board dispatched a temporary, parameterized workflow and a standalone job to a real Tutti factory through the connector. Both completed and the board recorded Succeeded. The temporary template was removed. The test exposed a difference between a process summary and an agent's explicit answer. After tightening the connector, replaying the two real results through the output filter returned only the expected text. The regression suite covers missing answers, transcript fallbacks, generator output and truncation.

## Delivery workflow

Tutti's Software Development template completed 12 planning and design jobs plus three generated implementation jobs. The [implementation plan](issues/implementation-plan.md) maps their rule modules to the application. The generated tests in `core/` cover initial release, machine eligibility and all 36 ordered status pairs. Run `node --test core/*.test.mjs` for those tests alone.

The saved template remained unchanged. The run used isolated artifact jobs with repository publication, Magic Patterns, storage, the home connector, browser integration and verification handled in the main checkout. The application uses the Magic Patterns palette. The workflow's provisional release colors were discarded, and its assignment choice was integrated into the release dialog.

## Shared local HTTPS

A separate browser check used the installed sites with normal certificate verification. The owner signed in, submitted a prompt and used the answer as input to a two-step workflow. Both steps succeeded in Tutti. The output on the Home board matched the final step's explicit answer. A restart retained the pairing, workflow catalog, history and results. The original gateway sites still answered successfully. The recording and all local state stay on the owner's computer.

## Local owner access

For [009](issues/009-local-owner.md), the gateway tests advanced the server clock by 13 hours in local owner mode. Password mode still expired at 12 hours. The browser saved a draft on an isolated board, reloaded and reopened the draft in a fresh browser context after a service restart. The tests rejected foreign origins, non-local peers and machine credentials on owner routes.

The installed HTTPS board opened in fresh desktop and phone browser contexts with certificate verification enabled. Neither browser sent a login request or received a session cookie. An open desktop tab continued polling after the server restarted. The board ID, issue count and machine pairings were unchanged. The connector advertised again after restart.
