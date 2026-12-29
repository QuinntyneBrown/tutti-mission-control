# 124 — Rename any board, including the default board

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

The owner can rename any private board, including the original Home board, from the Boards dialog. The new name survives reloads and restarts, and all work, settings and selections stay on the same board.

## Requirements

- [L2-004](../specs/L2.md#l2-004-protect-private-boards-and-prevent-duplicate-writes) — Protect private boards and prevent duplicate writes.
- [L2-006](../specs/L2.md#l2-006-manage-boards-across-screen-sizes-and-input-methods) — Manage boards across screen sizes and input methods.

## Design

- [Manage boards across devices](../detailed-designs/boards/manage-boards/README.md)
- [Protect boards and submissions](../detailed-designs/access/protect-boards/README.md)
- [Boards dialog](../mocks/dialogs/boards/default.html)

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

> User shall be able to rename a board, including default one

### Acceptance criteria

1. Every row in Choose a board has a separate Rename action, including Home, the current board and inactive boards. Opening it preselects the existing name. Cancel or Escape discards edits without sending a request or changing boards.
2. Saving updates the chooser immediately. For the active board, its heading, Boards control and dashboard context reflect the new name. Renaming an inactive board leaves the current board selected. Neither operation resets the view, filters, playback or layout.
3. Match creation rules. Reject blank input and names longer than 100 characters, trim outer whitespace and reject names taken by another board using the database's case-insensitive comparison. Allow case-only changes and treat an unchanged trimmed name as a no-op.
4. A duplicate or failed save leaves the original name intact and keeps the draft available for correction or retry. Prevent repeated submissions while saving.
5. Renaming Home preserves ID `home`, board order, jobs, machine links and saved layout. After restart there is still exactly one board with ID `home` and its new name. Another board may use the freed name Home without becoming the default.

### Implementation plan

1. Extend L2-004 and L2-006 with the criteria above and update [Choose a board](../journeys.md). Confirm the inline rename flow in Magic Patterns. Update the linked designs, chooser pattern and board mocks for editing, pending, conflict and retry states.
2. Write failing acceptance tests in [boards.test.mjs](../../tests/boards.test.mjs) using `owner(t)`. Create Second, rename inactive Home to Operations and verify Second stays selected. Open Operations, rename it again, reload and check both names and IDs via GET /api/boards. Also rename Second. Cover Cancel, Escape, keyboard Save, duplicate recovery, a failed request followed by retry, and preservation of a job and saved layout.
3. In [BoardStore.cs](../../backend/MissionControl.Api/BoardStore.cs) add an owner-protected `POST /api/boards/{id}/rename` alongside create, accepting `{name}` via a dedicated `RenameBoard.cs` record. Reuse creation validation before trimming. Return 400 for invalid input and use `Exists` for the existing 403 unknown-board behavior. Include `home` in the same code path.
4. Execute `UPDATE OR IGNORE boards SET name=$0 WHERE id=$1` with bound parameters. The existing UNIQUE COLLATE NOCASE constraint handles concurrent duplicates. Return 409 on a conflict and 200 with the updated `Board(id, name)` on success. Preserve the startup INSERT OR IGNORE seed. Avoid replacing rows, regenerating IDs or changing the schema.
5. In [workspace.html](../../frontend/src/app/workspace/workspace.html) wrap each chooser choice and its Rename button as siblings, with a unique accessible name such as `Rename Home`. For the editing row show a labeled, prefilled input with maxlength 100, Save and Cancel. Keep creation separate. Handle Enter and Escape locally, restore focus to the row action, announce errors and use [workspace.scss](../../frontend/src/app/workspace/workspace.scss) with tokens and BEM for wrapping and visible focus.
6. In [workspace.ts](../../frontend/src/app/workspace/workspace.ts) track the editing ID, draft, pending flag and error separately from `boardNameDraft`. Call `auth.request('boards/'+id+'/rename',{name})`. On success replace the matching entry in `boards` by ID and update `board` only if still selected. Avoid `select()` because it resets view state. Clear edit state on close and guard late responses from overwriting another draft.
7. Add API tests for unauthenticated access, unknown ID, whitespace, 100/101 characters, case-only edits, repeat saves and duplicate collisions. Using [server.mjs](../../tests/server.mjs), stop the first host and start another with the same temporary DISPATCH_DB. Reauthenticate and verify criterion 5, including reuse of the name Home and default selection with no stored board ID.
8. Run `npm run build && node --test tests/boards.test.mjs tests/board-choice-design.test.mjs tests/owner.test.mjs` from the root. Check both themes and the L2-006 width matrix with long names, keyboard and touch. Run `npm test` before publishing.

The chooser prototype was updated in Magic Patterns and its three affected frames built. The browser test failed first because the Rename action was absent. It now exercises the active and inactive boards, duplicate recovery, Escape, case-only changes and restart with the original database.
