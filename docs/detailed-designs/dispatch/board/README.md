# Mission Control board

## Overview

A single owner manages independent boards. The private local installation opens directly. Hosted boards require sign-in. A release authorizes a written request for execution. A job or workflow includes that authorization at creation. The owner can submit work while every home computer is asleep.

## Description

The Node service binds to loopback behind an HTTPS proxy. It checks the configured origin, accepts JSON writes and defaults to an expiring, HTTP-only owner session. A one-use pairing code enrolls one Tutti node on one board. SQLite stores credential digests, board membership, versioned workflow metadata and issue history. A write transaction selects one eligible issue and records its claimant. Reporting checks the same board, machine and claim identifier. Revocation ends access without releasing work.

The connector presents its local allowlist. A digest of the local definition identifies the workflow version. Only parameter names and required flags accompany the advertised title. The connector keeps a local journal, obtains a claim and calls the local owner API. It resumes observation by local identifier. An uncertain submission stops for inspection. It never accepts an API address or a workflow definition from Mission Control. Named assignment restricts the claiming installation. Tutti retains internal scheduling.

The browser renders user content as text and refreshes the selected board periodically. Tests exercise the HTTP boundary, a competing claim, local API requests, interruption and responsive interactions.

The release dialog starts from the saved assignment. The owner can change it before authorizing execution. One transaction validates a new assignment against the board and records Ready with that assignment.

The browser assigns each creation form a random submission identifier. The same transaction saves the payload fingerprint and issue ID. The API returns the stored issue on a matching replay and rejects changed content under that identifier.

The optional `routeDispatch` handler runs first on the shared HTTPS listener. The listener selects a dedicated certificate by TLS server name. The handler checks that name, the Host header and the socket peer before forwarding to the fixed loopback service. Other sites retain their handlers. The proxy passes the origin, session cookie, bearer credential and JSON content type. Mission Control checks the original origin and authenticates the request. A failed upstream connection ends the request with 502.

The local service manager starts the hostname registration, server and connector on login. A private directory holds the board and journal across restarts. The connector reuses the pairing and advertises the permitted templates.

`createDispatch` accepts `localOwner: true` only with the configured origin `https://tutti-dispatch.local`. The command line maps `DISPATCH_LOCAL_OWNER=1` to this option. The gateway enforces the client loopback check before forwarding to `127.0.0.1`. Mission Control checks the socket peer, Host and request URL. It rejects foreign origins and requires the exact origin on owner writes.

In this mode, local access grants owner rights on each request. Every account and process on the computer shares that trust. Machine requests still go through `store.agent`. The owner API rejects Authorization headers and disables login and logout. The board response includes `localOwner` so the browser hides Sign out. Refreshes, polls and restarts use the same checks without storing a session or a password in the browser.

Only a missing or expired password session produces a 401 response with `loginRequired: true`. The browser opens the password form on that signal. Other denials use the existing error and retry states.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| L2-001 | L1-001 | Given a board, saving a written issue leaves it in Backlog until the owner moves it to Ready. Run creates jobs and workflows in Ready immediately. Reject a second release and unknown types. |
| L2-002 | L1-002 | Given Ready work, only a machine with a matching stable assignment or Any, and permission for prompts or the exact advertised workflow version, can claim it. Renames preserve identity. Offline and changed workflows wait. |
| L2-003 | L1-002 | Given a claim, only its holder can report Running and a terminal result, or a start failure. Preserve ordered history. Never silently reassign or retry a claim. |
| L2-004 | L1-003 | Given an unauthenticated request, deny board contents. Protect owner mutations against cross-site requests. Authenticate machines separately and revoke them immediately. Isolate board data and machine access. Validate payloads, persist across restart and award one claim when two pollers race. |
| L2-005 | L1-002 | Given an authorized machine, use outbound polling to send only its identity, permitted workflow catalog, progress and bounded results. Execute approved prompts or stored definitions via local Tutti. Resume monitoring after disconnection without a second submission. Refuse insecure remote URLs, unsupported workflows and unapproved inputs. |
| L2-006 | L1-001 | Given an owner on a 360px phone or desktop, select and create boards, pair or revoke a machine, create each type and inspect assignment, progress, history and results. Offer sign-in and sign-out for password sessions only. Support keyboard navigation and both color schemes. Show errors and empty states in context. |
| L2-007 | L1-003 | Given a clean checkout, install and test from the lockfile. Document HTTPS hosting, data retention, limitations, recovery and verification. Production mode requires an HTTPS origin. Reject startup without a password unless the operator enables local owner access under L2-008. |
| L2-007 | L1-003 | The local gateway shall serve Mission Control on its own loopback HTTPS origin while preserving other sites. |
| L2-008 | L1-003 | The private local HTTPS installation shall keep the owner signed in without a password. |

## Diagrams

The connector initiates every call across the home boundary.

![System context](diagrams/context.png)

The board scopes issues and machine credentials. A claim records responsibility through completion.

![Data model](diagrams/model.png)

The connector waits for a confirmed claim before submitting the request.

![Run sequence](diagrams/run.png)

The gateway component view shows how the local installation shares one HTTPS listener. The owner and connector reach the same service as in the system context.

![Local HTTPS components](diagrams/https.png)

Every request takes one route. Only a local request with matching names reaches Mission Control.

![HTTPS request handling](diagrams/routing.png)

The same gateway serves both access modes. The service selects the mode at startup and authorizes each board request before reading the store.

![Owner access on first load and refresh](diagrams/owner.png)
