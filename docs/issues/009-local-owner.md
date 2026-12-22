# 009 — Keep the local owner signed in

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Open the installed Mission Control board directly without entering a password. Keep owner access after a refresh, a long absence or a restart.

## Requirements

- [L2-008](../specs/L2.md#l2-008--local-owner-access-l1-003) — Passwordless local owner access
- [L2-004](../specs/L2.md#l2-004--private-boards-l1-003) — Owner and machine access
- [L2-006](../specs/L2.md#l2-006--responsive-web-app-l1-001) — Board controls
- [L2-007](../specs/L2.md#l2-007--shared-local-https-gateway) — Local installation

## Design

- [Mission Control board](../detailed-designs/dispatch/board/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. Update L1/L2 requirements
- [x] 2. Update J01 at start
- [x] 3. Add the local owner option to the [Magic Patterns board](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=mvj145md3UypfSXLdwmT64)
- [x] 4. Check the [local board mock](../mocks/pages/board/local.html) in both themes
- [x] 5. Design system update N/A — hiding an action reuses the existing buttons and tokens
- [x] 6. Document local owner access
- [x] 7. Run failing acceptance tests, implement and pass `npm test`
- [x] 8. Record verification, close and publish on main

## Notes

Follow [008](008-local-https.md) for the shared HTTPS installation. Preserve password authentication for hosted boards and separate credentials for connectors. Keep private installation files outside Git.

The first tests caught the missing startup checks and required password. Browser tests then caught the Sign out action and the password form on a refused bearer request. All 88 tests and 220 layout checks passed. The [installed board check](../verification.md#local-owner-access) confirmed access across a server restart.
