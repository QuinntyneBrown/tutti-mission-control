# 049 — Serve a trusted local owner

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Route both HTTPS names through the gateway. Reject untrusted hosts and clients, verify automatic local access across restart and keep remote login required.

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
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; `npm test` green
- [x] 8. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

[Parent epic](026-mission-control.md) · Build on 048 in the planned delivery order. Start with a failing acceptance test for the outcome above.

tests/gateway.test.mjs uses a temporary TLS certificate, checks both names and wrong-host denial, tests the passwordless browser and stops the API to verify 502.
