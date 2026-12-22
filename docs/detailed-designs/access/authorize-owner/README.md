# Authorize the board owner

## Overview

The owner opens a private board through a password session or a trusted local installation. A session is a temporary server record identified by a browser cookie. Local access instead depends on the installation and the origin of each request.

## Description

**Sign in** opens Live after successful authentication. A previously authenticated owner who loses the session sees **Session expired**. The shell closes subscriptions and clears board details, dialogs and cached results before offering sign-in. **Access denied** withholds private data when a board falls outside the session’s scope. A transport error offers Retry separately from login.

**Local owner** omits Sign out and opens Live directly. The Magic Patterns control previews this presentation. Only server policy grants access.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

Angular `OwnerShell` requests the board on startup. Only a 401 response with `loginRequired` opens the password form. The `localOwner` response flag hides Sign out. Other failures retain an error and retry action. These decisions follow `api` and `signIn` in [`public/app.js`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/public/app.js).

In the ASP.NET Core API, `OwnerEndpoints` applies `OwnerPolicy` before accessing `BoardStore`. The policy follows `createDispatch` in [`server.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/server.mjs). Password mode limits failed logins to ten per minute and issues an HTTP-only, SameSite Strict cookie with Secure on HTTPS. The in-memory session ends on logout, after 12 hours or after a service restart.

`DISPATCH_LOCAL_OWNER=1` requires an exact match for `https://tutti-mission-control.local` or the legacy `https://tutti-dispatch.local` at startup. Only the configured host can access that instance. The gateway checks the original peer. The API checks loopback, Host, request origin and URL. Browser writes require the exact Origin and JSON. Each local request obtains access independently of cookies. Login and logout routes are disabled. All local accounts and processes share that trust.

Owner routes reject Authorization headers. Machine enrollment still needs a valid pairing code. Advertisement, polling and reporting require a current machine token in either owner mode.

## Requirements

The [specification](../../../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-008` | `L1-003` | Passwordless owner access must require explicit activation on the private local HTTPS installation. Machine authentication must remain independent. |

## Diagrams

### System context

The owner opens a private board through a password session or a trusted local installation.

![System context — Authorize the board owner](diagrams/c4-context.png)

### Containers

The Angular board calls the ASP.NET Core API. The service owns the SQLite board database.

![Containers — Authorize the board owner](diagrams/c4-container.png)

### Components

OwnerEndpoints delegates the decision to OwnerPolicy.

![Components — Authorize the board owner](diagrams/c4-component.png)

### Class structure

OwnerPolicy uses OwnerRequest to evaluate local trust or session expiry.

![Class structure — Authorize the board owner](diagrams/class-structure.png)

### Use local access

The local policy checks the request even when no cookie exists.

![Use local access — Authorize the board owner](diagrams/sequence-use-local-access.png)

### Use a password session

The browser prompts for a password only when the API identifies a missing session.

![Use a password session — Authorize the board owner](diagrams/sequence-use-a-password-session.png)
