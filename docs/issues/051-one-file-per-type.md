# 051 — Keep each C# and frontend type in its own file

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1 day

## Goal

Keep authored and generated types independently discoverable across both applications.

## Requirements

- [AGENTS.md](../../AGENTS.md) sets the source layout rule.
- Preserve [L2-004 AC13](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes).

## Design

[Project layout](../detailed-designs/README.md#target-project-layout). Use the upstream one-file-per-type generator. Package entry points re-export their existing public API.

## Definition of done

- [x] 1. Record the source constraint. Existing behavior requirements apply.
- [x] 2. N/A — no owner journey changes.
- [x] 3. N/A — no design changes.
- [x] 4. N/A — no mock changes.
- [x] 5. N/A — no visual changes.
- [x] 6. Document the type layout.
- [x] 7. Fail a source layout check before splitting files and pass npm test afterward.
- [x] 8. Close and publish on main.
