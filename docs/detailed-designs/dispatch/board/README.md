# Historical Mission Control board implementation

## Overview

This reference describes the JavaScript client and Node.js service removed in [issue 014](../../../issues/014-remove-implementation.md).
The [target designs](../../README.md) define the Angular frontend in `frontend/`
and the .NET backend in `backend/`.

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
| --- | --- | --- |
| `L2-001` | `L1-001` | The owner must control when written issues become eligible for execution. Running a job or workflow authorizes it immediately. |
| `L2-002` | `L1-002` | A claim must match the board, stable machine identity and local permissions. Any allows every otherwise eligible machine on that board to compete. |
| `L2-003` | `L1-002` | The board must accept progress only from the credential that claimed the item. The board must preserve an ordered history for inspection. |
| `L2-004` | `L1-003` | The service must separate owner and machine access, validate writes and preserve board data across restarts. Concurrent claims and repeated submissions must have a single effect. |
| `L2-005` | `L1-002` | The connector must poll outbound, execute approved work through local Tutti and keep private execution data at home. |
| `L2-006` | `L1-001` | All owner flows must work in light and dark themes across XS (below 576 px), S (576–767 px), M (768–991 px), L (992–1199 px) and XL (1,200 px and above). Exercise the flows below at 320, 360, 575, 576, 767, 768, 991, 992, 1,199, 1,200 and 1,280 CSS pixels. |
| `L2-007` | `L1-003` | Operators must be able to reproduce the installation, enforce secure startup and route a private HTTPS site alongside existing sites. |
| `L2-008` | `L1-003` | Passwordless owner access must require explicit activation on the private local HTTPS installation. Machine authentication must remain independent. |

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
