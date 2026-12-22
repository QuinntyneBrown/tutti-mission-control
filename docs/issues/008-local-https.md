# 008 — Run Mission Control alongside Tutti on local HTTPS

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Open the private Home board at https://tutti-dispatch.local and run a prompt and a saved workflow through https://tutti.local. Record a local walkthrough.

## Requirements

- [L2-007](../specs/L2.md) — HTTPS operation and local routing
- [L2-005](../specs/L2.md) — Home connector

## Design

- [Detailed design](../detailed-designs/dispatch/board/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. Update requirements
- [x] 2. Update J01 at start
- [x] 3. Magic Patterns — N/A, hosting only
- [x] 4. HTML mocks — N/A, no screen changes
- [x] 5. Design system — N/A, no component changes
- [x] 6. Update the board design
- [x] 7. Verify the failing routing test, passing suite and installed services
- [x] 8. Record results, close and publish on main

## Notes

Keep owner credentials, pairing data, machine identity, local paths and live recordings out of the public repository.

The first routing check reached the old handler instead of the authenticated board. A second check caught the TLS listener's missing server name case. Both now pass. The [installation check](../verification.md#shared-local-https) covered a real prompt, a two-step workflow and recovery after restart. The local walkthrough runs for 1 minute 46 seconds.
