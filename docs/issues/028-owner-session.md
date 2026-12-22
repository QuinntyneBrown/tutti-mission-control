# 028 — Authenticate remote owners

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

Protect the ASP.NET API with owner sessions and origin checks. Verify sign-in, expiry, sign-out and private state clearing in the Angular shell.

## Requirements

- [L2-004](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) — Protect private boards and prevent duplicate writes
- [L2-008](../specs/L2.md#l2-008-keep-the-owner-signed-in-on-a-trusted-local-installation) — Keep the owner signed in on a trusted local installation

## Design

- [Protect boards and submissions](../detailed-designs/access/protect-boards/README.md)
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

[Parent epic](026-mission-control.md) · Build on 027 in the planned delivery order. Start with a failing acceptance test for the outcome above.

The [browser acceptance test](../../tests/owner.test.mjs) covers login, missing and foreign origins, logout and cookie loss. The shell uses the shared theme, button and top bar styles. The remaining catalog primitives are Angular host directives for the shared CSS.
