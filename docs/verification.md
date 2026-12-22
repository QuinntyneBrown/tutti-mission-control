# Verification

Run `npm ci`, install Chromium using `npx playwright install chromium`, then run `npm test` and `npm run test:design`.

| Check | Evidence |
|---|---|
| Owner releases three of twenty ideas, freezes other work, saves offline assignments | tests/board.test.mjs |
| Two simultaneous claims, board separation, revocation, stale workflow and results | tests/board.test.mjs |
| Restricted catalog, real HTTP requests to a local Tutti test double, local session, restart and lost reply | tests/connector.test.mjs |
| Owner journeys at phone and desktop widths in Chromium | tests/web.test.mjs |
| HTTPS configuration, session cookie and issue viewer | tests/operation.test.mjs |
| Navigation and layout for mock and component pages | tools/design-check.mjs |

The automated suite uses isolated temporary databases. It does not require a running Tutti installation, production credentials or internet access once dependencies and the browser are installed.
