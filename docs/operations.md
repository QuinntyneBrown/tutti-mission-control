# Operation and recovery

## Hosting

Run one Mission Control service under a dedicated account with a persistent directory. Keep the repository, SQLite files, connector journal, secrets and backup files outside the public document root. The server serves only its bundled UI and API. Put a TLS proxy on the same host. For example, with your own DNS name, a Caddy site can forward traffic to the local listener.

```caddyfile
dispatch.example.org {
    reverse_proxy 127.0.0.1:4310
}
```

Set the origin to match the external URL exactly. The service checks Host, JSON content type, browser origin and the session cookie. Password sessions expire after 12 hours or on restart. Failed logins are limited to ten per minute per service. Restrict access at the proxy as appropriate for your host. There is one shared owner identity and no registration or team access.

| Setting | Meaning |
|---|---|
| DISPATCH_PASSWORD | Random secret with at least 20 characters. Required unless local owner access is enabled. Restart with a new secret to rotate it. |
| DISPATCH_LOCAL_OWNER | Set to `1` only behind the private loopback gateway for `https://tutti-dispatch.local`. Defaults to off. Any other origin with this option enabled prevents startup. |
| DISPATCH_ORIGIN | Exact HTTPS origin without a trailing slash. Development also allows HTTP on 127.0.0.1. |
| DISPATCH_PORT | Numeric loopback listener port, default 4310. |
| DISPATCH_DB | Persistent SQLite path. Defaults to mission.db in the working directory. |
| DISPATCH_WEB | Compiled browser directory. Defaults to frontend/dist/mission/browser relative to the content root. |

## Install and start

Use Node 24, the .NET 10 SDK and OpenSSL. From a clean checkout run the following commands. Configure the API settings above privately before the last command. Use absolute storage paths outside the checkout with access restricted to the service account.

```sh
npm ci
npx playwright install chromium
npm test
dotnet backend/MissionControl.Api/bin/Release/net10.0/MissionControl.Api.dll
```

Open the configured origin, sign in and select a board. Use a separate supervised process for each service. When launching outside the checkout set DISPATCH_WEB explicitly.

## Share a local HTTPS listener with Tutti

Map tutti.local and tutti-mission-control.local to loopback. Configure a trusted PEM certificate covering both DNS names and set GATEWAY_CERT and GATEWAY_KEY to its certificate and private key files. Set TUTTI_PORT to the private Tutti HTTP listener and DISPATCH_PORT to the API port. Run `dotnet backend/MissionControl.Gateway/bin/Release/net10.0/MissionControl.Gateway.dll`. GATEWAY_PORT defaults to 443. The gateway also recognizes the legacy board name tutti-dispatch.local. The API accepts only its configured host. If another proxy owns the port, preserve its routes and add the Mission Control upstream there with matching Host, TLS name and loopback restrictions.

Set DISPATCH_ORIGIN to https://tutti-mission-control.local (or https://tutti-dispatch.local for an existing installation). To bypass login on a trusted single-user host only, also set DISPATCH_LOCAL_OWNER=1 on the API. **Every local process with access can then read boards, enroll machines and release work.** Verify both sites in a private window. To restore password access remove that setting, set the password and restart the API.

## Connect a home machine

For a Windows ARM64 computer on a trusted LAN, follow the [private machine gateway and setup scripts](../tools/home/README.md). The gateway runs separately from the local owner site. Use this setup when the remote connector cannot reach a loopback-only board.

Under Machines, create a single-use pairing code. Supply DISPATCH_PAIR_CODE privately for first enrollment within ten minutes. Set DISPATCH_URL to the board origin, DISPATCH_NAME to a display name and DISPATCH_JOURNAL to a dedicated private SQLite file per board and local Tutti instance. Set TUTTI_TOKEN to a local token with job submission and read access. TUTTI_URL defaults to https://tutti.local. For isolated development both clients also accept HTTP on 127.0.0.1.

Set `DISPATCH_FACTORY=1` on a trusted connector to open Factory by default. This includes peer discovery and shares the factory’s six job counters, CPU percentages, slot counts and the kind, status and timestamps of the last 100 jobs with the board. The connector reads the local Tutti node, metrics and jobs endpoints. Job titles, identifiers, repositories, prompts and answers stay out of this snapshot. The matrix runs from oldest to newest. Filter Recent jobs by outcome to highlight matches. Select Live to return to board-specific measurements. Disable the option and restart the connector to clear the snapshot on its next check-in.

Choose **Inspect sample** to hold the dated activity and ledger while computers continue to update. Pointing at a mark or focusing it also holds the sample. Use the arrow keys, Home or End to move, Enter to locate a row and **Back to activity** to return. **Show latest** releases the selection. A position identifies a job only within that sample. Recent jobs and the ledger can be read at different times.

**Computers** shows capacity for one reporting connector and its peers. Configured slots include paused computers. Accepting slots require a reachable computer accepting work. Reported free includes only confirmed openings on accepting peers. The connector does not report its own openings. A report remains available at 60 seconds and expires after that. Choose another source explicitly or refresh to check for a new report.

Set `DISPATCH_PEERS=1` on a trusted connector to show the local Tutti factory in Live and Machines. Discovery is off by default. This shares peer names, node IDs, availability and capacity with the board. Tutti decides where jobs run. A peer needs no installation to appear here. Direct assignment requires a separately paired connector. If peers disappear, check local access to `GET /api/peers` and the reporting machine’s last contact.

Set DISPATCH_JOBS=1 to allow direct prompts and released issues. For workflows point DISPATCH_TEMPLATES at a private JSON array. Assign a new versioned key whenever a definition changes.

```json
[{"key":"build@1","title":"Build","inputs":[{"name":"branch","label":"Branch","required":true}],"steps":["Build {{branch}}","Check"]}]
```

Run `dotnet backend/MissionControl.Connector/bin/Release/net10.0/MissionControl.Connector.dll`. Use `--once` for a single poll. Remove the pairing code from the service environment after enrollment and retain the journal. Check that the machine appears on the intended board. Returning answer text requires both DISPATCH_RESULTS=1 and owner consent on the item. Only explicit output is eligible, up to 4,096 UTF-16 code units.

## Backup and recovery

1. Stop all connectors and then the API. Copy the database and any SQLite sidecar files together into protected storage. Keep each journal separately on its original machine. It contains credentials and submission records. Protect backups like live data.
2. Restore into an empty private directory with the same permissions. Keep the old service stopped. Start only the API with DISPATCH_DB pointing to the restored copy. Sign in again and verify boards, history and machine identities.
3. Before allowing connector traffic, reapply any revocations made after the backup. Compare Ready and active claims against local Tutti jobs and journals. An older backup can reintroduce completed work. Keep affected connectors stopped until conflicts are resolved.
4. Restart each worker with its original journal. It resumes known IDs and reuses lost claim requests. Inspect uncertain submissions locally before authorizing a replacement. Revocation prevents future board access but cannot cancel work already accepted by Tutti.

Monitor storage growth. SQLite retains prompts, inputs, results and observations without automatic expiration. Keep data, secrets and backups out of Git and the web root.
