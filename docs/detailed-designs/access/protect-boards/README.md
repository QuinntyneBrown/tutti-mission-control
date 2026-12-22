# Protect boards and submissions

## Overview

The owner grants one home connector access to a private board. A pairing code enrolls the connector once. A submission ID identifies one attempt to create work across network retries.

## Description

**Manage machines** opens for the selected board. Pair machine displays a single-use code and its ten-minute lifetime. The prototype’s Complete pairing simulates redemption. Production adds a row after connector redemption. The owner browser never receives the machine token.

**Revoke access** identifies the installation by name and stable ID. Cancel leaves the pairing active. Confirmation refreshes the list after the API acknowledges removal. Historical runs retain the original identity and pinned work cannot transfer to a new pairing with the same name.

The [target architecture](../../README.md) places Angular in `frontend/` and the .NET services in `backend/`.

Angular `MachinesDialog` requests a code for the selected board. `AccessEndpoints` separates owner routes from machine routes as `createDispatch` does in [`server.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/server.mjs). Owner writes require a matching origin and JSON. Machine routes use a code for enrollment and a bearer token thereafter. A token grants no owner rights.

`AccessService` replaces an outstanding code for that board and expires it after ten minutes. Enrollment consumes the code and stores the credential digest atomically. Revocation removes that pairing. Advertisement, claim and report each check the current credential, including for work already claimed. Board scope comes from the credential.

`BoardStore` preserves the `boards`, `machines`, `codes`, `issues` and `submissions` tables in [`store.mjs`](https://github.com/QuinntyneBrown/tutti-mission-control/blob/fa620970c1f12c71efd8d98b95c02fbab652c23e/store.mjs). A single writer commits the submission fingerprint and item together. The API compares retries using the existing serialized JSON representation, including property order. The compatibility tests compare fingerprints for the same browser payload across runtimes. An unchanged retry returns the original item after restart. A conflicting retry leaves the item intact. The [claim design](../../execution/claim-work/README.md) covers competing writers.

### 028 · Authenticate remote owners

The browser checks the session on entry. A 401 clears the private component tree. The host binds to loopback and requires an explicit external origin. Development allows HTTP on numeric loopback only.

### 029 · Open and create private boards

A single installation has one owner. SQLite stores a stable ID and case-insensitive unique name for each board. Each browser remembers only the selected ID. The API validates that ID before loading a snapshot. Angular drops old results on switch and ignores late responses.

### 032 · Pair and revoke a connector

Store only token digests. A replacement invalidates the previous ten-minute code. Redemption and revocation serialize with other machine writes. Scope each machine route by its bearer credential.

### 050 · Verify installation and recovery

Build all release artifacts from the lockfile. Verify a stopped database snapshot in a new API process, relying on synthetic identities and fixture outputs. Exercise keyboard focus, theme preservation and overflow at each required boundary.

## Requirements

The [specification](../../../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-004` | `L1-003` | The service must separate owner and machine access, validate writes and preserve board data across restarts. Concurrent claims and repeated submissions must have a single effect. |

## Diagrams

### System context

The owner grants one home connector access to a private board.

![System context — Protect boards and submissions](diagrams/c4-context.png)

### Containers

The Angular board calls the ASP.NET Core API. The service owns the SQLite board database.

![Containers — Protect boards and submissions](diagrams/c4-container.png)

### Components

AccessEndpoints delegates the decision to AccessService.

![Components — Protect boards and submissions](diagrams/c4-component.png)

### Class structure

AccessService uses Submission to check board scope and replay identity.

![Class structure — Protect boards and submissions](diagrams/class-structure.png)

### Pair and revoke

The connector exchanges a short-lived code for a board credential.

![Pair and revoke — Protect boards and submissions](diagrams/sequence-pair-and-revoke.png)

### Replay a submission

The same form keeps its ID until the owner opens a fresh form.

![Replay a submission — Protect boards and submissions](diagrams/sequence-replay-a-submission.png)
