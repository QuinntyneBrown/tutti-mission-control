# 056 — Pair a Windows connector over private HTTPS

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Pair a remote Windows computer with Home without opening the owner interface to the network. Supply a repeatable Mac gateway installation and a private Windows setup package.

## Requirements

- [L2-007](../specs/L2.md#l2-007-install-and-operate-mission-control-alongside-tutti) — Install and operate Mission Control alongside Tutti
- [L2-008](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) — Keep the owner signed in on a trusted local installation

## Design

- [Operate the private service](../detailed-designs/access/operate-service/README.md)
- [Authorize the board owner](../detailed-designs/access/authorize-owner/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — The existing Home design applies.
- [x] 4. N/A — No new screen or state needs a mock.
- [x] 5. N/A — No component or token changed.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md). Preserve existing pairing identities and require a separate decision before enabling claims.

The initial gateway test returned 421 for the new origin. The isolated listener now verifies source, TLS and machine access. The test runs the setup companion and connector against an isolated board, including duplicate prevention and journal reuse. The [installer](../../tools/home/README.md) builds a Windows ARM64 package. Native Windows account permissions, DPAPI and scheduled startup remain manual deployment checks.
