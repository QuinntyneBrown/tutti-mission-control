# Tutti Mission Control

Capture an idea on your phone, release it when you are ready and follow the result from the same board. The [architecture](docs/detailed-designs/README.md) uses Angular in `frontend/` and .NET in `backend/`. A connector on each trusted computer polls the board and calls [Tutti](https://github.com/QuinntyneBrown/tutti) locally.

![Mission Control showing a private board with a backlog, ready work, a running job and a result](docs/assets/board.png)

| Action | What happens |
|---|---|
| **New Issue** | Save a title and description in Backlog. **Move to Ready** authorizes the description as a prompt. |
| **New Job** | Enter a prompt. **Run** queues it immediately. |
| **Run Workflow** | Choose an advertised workflow and supply its inputs. **Run** queues it against that exact version. |

Choose **Any available machine** or reserve work for a named computer. Its stable ID survives a rename. An offline machine keeps its assignments. The claimant submits work into its home Tutti factory, which schedules individual jobs. A named assignment does not pin every step to that computer.

## Implementation status

[Epic 026](docs/issues/026-mission-control.md) covers the Angular owner application, .NET API, connector, local HTTPS gateway and telemetry review. See [installation and recovery](docs/operations.md) for configuration and [verification](docs/verification.md) for coverage and limits.

Use Node 24, the .NET 10 SDK and OpenSSL. Follow [Run the owner shell](#run-the-owner-shell) to build and test from the repository root.

### Update the message contract

Edit [the board contract](contracts/messages.json) and bump its version. Use [tutti-protocol at 1cb97d5](https://github.com/QuinntyneBrown/tutti-protocol/tree/1cb97d5c7d5d2a5aa7b99e595a259d4320d00adc) in a sibling checkout or set `TUTTI_PROTOCOL` to its directory. Run `npm run generate:messages`, `npm install` and `npm test`. Review both generated directories and the lockfile together. Normal builds use the checked-in outputs.

<details>
<summary>Historical Node.js setup and operation</summary>

## Run locally

Use Node.js 24. The server and connector use built-in modules, including SQLite. Playwright is a development dependency.

```sh
git clone https://github.com/QuinntyneBrown/tutti-mission-control.git
cd tutti-mission-control
npm ci
npx playwright install chromium
npm test
npm run test:design
```

The [private local HTTPS installation](docs/operations.md#share-a-local-https-listener-with-tutti) opens [Home](https://tutti-dispatch.local) directly, even after a restart. It trusts everyone on that computer. Use it only on a trusted, single-user Mac.

For the standalone development server, set `DISPATCH_PASSWORD` to a unique, randomly generated owner password of at least 20 characters. Keep it in a password manager. For example, in Bash or Zsh, read it without saving the value in your shell history.

```sh
read -rs DISPATCH_PASSWORD
export DISPATCH_PASSWORD
npm start
```

Open [the local board](http://127.0.0.1:4310). Use the numeric loopback address. Sign in, open **Boards** to create another board, or use **Home**. You can save and release work before connecting any machines.

## Connect a home machine

Install this checkout on the same computer as Tutti. Confirm that the local owner UI works and that the node has joined its factory. List available workflow IDs.

```sh
npm run connector -- --list
```

In **Machines**, choose **Create pairing code**. A code works once on this board within ten minutes. Creating a new one replaces the previous code. In a separate terminal on the home computer, configure the address and permissions. The example enables standalone prompts and released issues on a local test board.

```sh
export DISPATCH_URL=http://127.0.0.1:4310
export DISPATCH_JOBS=1
read -rs DISPATCH_PAIR_CODE
export DISPATCH_PAIR_CODE
npm run connector
```

For workflow-only use, omit `DISPATCH_JOBS` and set `DISPATCH_WORKFLOWS` to a comma-separated list of trusted template IDs. To allow both, set both variables. Review workflow permissions and parameter substitutions before enabling them. A trusted Mission Control host can send arbitrary prompts if prompt execution is enabled.

The connector polls every ten seconds. After pairing, unset `DISPATCH_PAIR_CODE` before restarting. Reuse the same journal. Open an issue to see its claimant, timestamped history and outcome. Set `DISPATCH_RESULTS=1` only if the board may receive explicit text results. Read [operation and recovery](docs/operations.md) before enabling a remote board.

## Host a remote board

Run the app on a trusted public server with persistent storage behind an HTTPS reverse proxy. Set `DISPATCH_PASSWORD`, leave `DISPATCH_LOCAL_OWNER` unset and use `NODE_ENV=production`. Set `DISPATCH_ORIGIN` to the exact HTTPS origin without a trailing slash. Forward the original Host header to the loopback listener. Point each connector at that HTTPS origin. Keep the home Tutti API private. No inbound home port or VPN is required.

</details>

## Development

- [Requirements](docs/specs/L2.md), [journeys](docs/journeys.md) and [detailed design](docs/detailed-designs/README.md)
- [Magic Patterns](docs/designs.md), [HTML states](docs/mocks/index.html) and [design system](docs/design-system/index.html)
- [Watch the 60-second research summary](docs/videos/01-still-two/01-still-two.mp4) or [explore the nine narrated films](docs/videos/README.md)
- [Mission control interface research](docs/research/mission-control/README.md), [screenshot comparisons](docs/research/mission-control/index.html) and [chart experiments](docs/research/mission-control/examples.html)
- [Markdown issues](docs/issues/README.md) and the read-only viewer via `npm run issues` on [port 4321](http://127.0.0.1:4321)
- [Operations](docs/operations.md) and [verification](docs/verification.md)

Create numbered Markdown issues from the [template](docs/issues/TEMPLATE.md). Write a failing acceptance test for the requirement before implementation. Run `npm test` before pushing to main. Mission Control board data is independent of these repository issues.

[MIT license](LICENSE)

### Run the owner shell

From the repository root run `npm ci`, `npx playwright install chromium` and
`npm test`. Set `DISPATCH_PASSWORD` privately to at least 20 characters.
For development only, run the following and open http://127.0.0.1:4310.

```sh
ASPNETCORE_ENVIRONMENT=Development DISPATCH_ORIGIN=http://127.0.0.1:4310 dotnet backend/MissionControl.Api/bin/Release/net10.0/MissionControl.Api.dll
```

The API listens on numeric loopback. Production requires an HTTPS origin and
a reverse proxy preserving Host. Set `DISPATCH_WEB` to the compiled browser
directory when starting from another directory.
