# 014 — Remove frontend and backend code implementation

**Status:** Completed · **Type:** Maintenance · **Journey:** n/a

## Goal

Delete the previous Mission Control frontend and backend code implementation while keeping the standalone Issues Viewer (`tools/issues-viewer/`), repository documentation, specifications, mocks, design system and issue verification tooling.

## Changes

- Removed frontend implementation in `public/`.
- Removed backend implementation in `server.mjs`, `store.mjs`, `connector.mjs`, `core/` and `tools/local-gateway.mjs`.
- Removed frontend and backend test suites (`tests/accessibility.test.mjs`, `tests/board.test.mjs`, `tests/connector.test.mjs`, `tests/helpers.mjs`, `tests/local-gateway.test.mjs`, `tests/operation.test.mjs`, `tests/web.test.mjs`) and kept standalone viewer coverage in `tests/issues-viewer.test.mjs`.
- Removed obsolete `start` and `connector` scripts from `package.json`; kept `issues`, `test` and `test:design`.
- Kept `tools/issues-viewer/`, `tools/verify-issues.mjs`, `tools/design-check.mjs` and all documents under `docs/`.

## Verification

Verified with `npm test` (`tools/verify-issues.mjs` verified 14 issues and `tests/issues-viewer.test.mjs` passed both HTTP API and Chromium viewer checks).

Product [requirements](../specs/L2.md), [journeys](../journeys.md), mocks, design system and detailed designs remain intact.
