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
| DISPATCH_ORIGIN | External HTTPS origin. Required in production. With no origin, only the local HTTP address is supported. |
| PORT | Loopback listener, default 4310 |
| DISPATCH_DB | Board database, default data/dispatch.sqlite |
| DISPATCH_URL | Connector destination. HTTPS except for local tests. |
| TUTTI_URL | Local owner origin. Defaults to https://tutti.local. A loopback host and port can also be used. |
| DISPATCH_PAIR_CODE | One-time board enrollment. Remove from the environment after use. |
| DISPATCH_JOURNAL | One local credential and run journal per board. Defaults to data/connector.sqlite. Give each process a separate file. |
| DISPATCH_JOBS | Set to 1 to allow free-form prompts and released descriptions. |
| DISPATCH_WORKFLOWS | Comma-separated local template IDs. Empty means none. Repeating workflows are excluded. |
| DISPATCH_RESULTS | Set to 1 to include explicit text output from the job or final workflow step. Defaults to status and local reference only. |

Run each connector under the local owner account. Keep TLS verification enabled. The supplied connector command trusts system CAs for the local Tutti certificate. Names, stable IDs, approved workflow titles, input labels and required flags, definition fingerprints, local run IDs and outcomes cross the boundary. Definitions, configured defaults, logs and artifacts stay local. Explicit text results can contain sensitive content. Mission Control omits structured output and known transcript fallbacks. Each result is bounded to 4096 UTF-16 code units.

## Work and recovery

A machine claims one request at a time. The browser refreshes every five seconds. The machine list regards a node as offline after a minute without an advertisement. A Ready item waits when the selected machine is absent or no machine advertises the exact workflow version. Restore that version or intentionally submit a new request. A workflow needing review must be handled on the local Tutti installation.

If connectivity drops, restart the connector with its original journal. It reuses the request identity after a lost claim reply and resumes monitoring accepted submissions. An uncertain submission is marked Failed with an inspection warning. Check local Tutti history before sending replacement work. The server never expires a claim into Ready. Loss of the journal may strand a claim and requires manual reconciliation.

Use **Machines → Remove** to revoke a board credential. This stops further access. Work already accepted by Tutti may still run. A replacement enrollment requires a new code and a fresh journal and cannot update the previous credential’s claims. Stop a compromised connector and inspect local runs as well.

## Data retention

The service keeps board data, prompts, inputs, history and reported results in SQLite until the operator removes the database. There is no application-level encryption or automatic pruning. Use encrypted volumes, restrict file access and use a trusted hosting provider. Protect the connector journal like a password. Pairing codes and server-side machine credentials are stored as digests. The home journal holds the actual token.

For a consistent file backup, stop the server and copy its database directory including any SQLite sidecars. Keep journals separately on their original hosts. Before restoring an older backup, pause all connectors and reconcile the snapshot against local jobs. Stale Ready records and rolled-back revocations could otherwise authorize unintended work.

If a Run response is lost, resubmit from the same open form without editing it. Mission Control recognizes the original submission even after a service restart. After navigating away, inspect the board before trying again. A newly opened form represents new work.

## Share a local HTTPS listener with Tutti

For a private installation on the same Mac, use `https://tutti-dispatch.local` for both `DISPATCH_ORIGIN` and `DISPATCH_URL`. Keep `TUTTI_URL=https://tutti.local`. Use the production server on `127.0.0.1:4310`.

**Anyone with local access can read the board, pair machines and release work in local owner mode.** Use this mode only on a trusted single-user computer. Keep the gateway's loopback peer, TLS name and Host checks in place. Never expose this mode through a tunnel, network listener or another reverse proxy. A proxy on the same computer can appear local to Mission Control.

1. Register the Mission Control name on loopback. On macOS, a login service can keep `dns-sd -P "Tutti Mission Control" _https._tcp local 443 tutti-dispatch.local 127.0.0.1` running.
2. Issue a dedicated certificate for `tutti-dispatch.local` from the locally trusted CA. Keep the key outside the document root. Leave the existing certificates and trust settings intact.
3. If a Node HTTPS gateway already owns port 443, copy [local-gateway.mjs](../tools/local-gateway.mjs) into its private installation. Register the certificate and call the route first in its existing request handler. This example assumes a single existing listener named `handleSites` and the Mission Control certificate and key loaded as buffers.

```js
import { routeDispatch } from './local-gateway.mjs'

httpsServer.addContext('tutti-dispatch.local', { cert, key })
httpsServer.off('request', handleSites)
httpsServer.on('request', (req, res) => {
  if (!routeDispatch(req, res)) handleSites(req, res)
})
```

4. Set `NODE_ENV=production` and `DISPATCH_LOCAL_OWNER=1` in the server service. A launcher that calls `createDispatch` directly passes `localOwner: true` and the exact origin instead. Omit the password. Keep the SQLite database and connector journal in their existing private directory outside the checkout.
5. Start the server and connector as separate services with automatic restart. For a new installation, pair once as described in [Connect a home machine](../README.md#connect-a-home-machine). Keep the journal and remove the pairing code from future launches.
6. Verify `curl -fsS https://tutti-dispatch.local/api/board -o /dev/null` and the existing sites. Open the board in a private window. Check **Machines** after restarting the service. The board opens directly without a session cookie, password prompt or Sign out action. Lock the Mac when stepping away.

To restore password sessions, remove the local owner setting, supply an owner password and restart the server. Reload the page. The board API then returns 401 until sign-in. The connector keeps its existing pairing in either mode.

Create workflow templates in [Tutti](https://tutti.local/workflows/new). Save the template, review its permissions and add its ID to the connector's `DISPATCH_WORKFLOWS` list. Restart the idle connector with its original journal. **Run Workflow** now offers the template on the paired board. **New Job** accepts a standalone prompt when `DISPATCH_JOBS=1`. An explicit answer file lets Mission Control display the answer when `DISPATCH_RESULTS=1`. A run with only a process transcript shows the reference and status.

Back up the existing gateway before changing it. A gateway reinstall may replace the route. To roll back, stop the connector, server and name registration, restore the prior gateway handler and restart it. Keep the private data directory for recovery.
