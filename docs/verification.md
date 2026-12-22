# Verification

Run `npm ci`, install Chromium using `npx playwright install chromium`, then run `npm test` and `npm run test:design`.

| Check | Evidence |
|---|---|
| Owner releases three of twenty ideas, freezes other work, saves offline assignments | tests/board.test.mjs |
| Two simultaneous claims, board separation, revocation, stale workflow and results | tests/board.test.mjs |
| Restricted catalog, real HTTP requests to a local Tutti test double, local session, restart and lost reply | tests/connector.test.mjs |
| Owner journeys at phone and desktop widths in Chromium | tests/web.test.mjs |
| Keyboard navigation, focus return and axe checks in two themes | tests/accessibility.test.mjs |
| HTTPS configuration, session cookie and issue viewer | tests/operation.test.mjs |
| Navigation and layout for mock and component pages | tools/design-check.mjs |

The automated suite uses isolated temporary databases. It does not require a running Tutti installation, production credentials or internet access once dependencies and the browser are installed.

The browser exercises 320px and 360px phone widths and a 1280px desktop, light and dark themes, multiline inputs and a lost response after Run. The retry test aborts the browser response after the server has stored a job. A second submission from the same form returns that job. The API repeats the check across a service restart.

A separate loopback TLS check used a temporary HTTPS proxy with certificate validation, the production cookie configuration and an actual local Tutti node. It verified the Software Development template's required and optional inputs, refusal to claim a Backlog item, and credential revocation. This check used no public deployment.
