# 084 — Allow dashboard test fixtures to finish during a board refresh

**Status:** Completed · **Type:** Test · **Journey:** J02

## Goal

Run the [dashboard checks](../definition-of-done.md) while the test owner session is open. Preserve the archive boundaries and the exact metric limit while creating the test data.

## Requirements and design

[J02](../journeys.md) · [L2-014 AC4 and L2-018 AC4](../specs/L2.md) · [Review](../mocks/pages/review/default.html) · [Metric limit](../mocks/dialogs/layout/limit.html)

## Verification

The full test command failed repeatedly before reaching its assertions. The live test server was using the temporary database while [archive](../../tests/archive.test.mjs) inserted a baseline and 235 records, or [layout](../../tests/layout.test.mjs) seeded 250 machines. Both failures reported SQLite error 5. The layout tests passed in isolation. Stopping the separate design sweep left the archive failure reproducible.

Run the two affected files together, then run `npm test`. Check for all three archive pages and successful validation at 500 identifiers with rejection at 501.

Both fixture connections now wait up to three seconds for SQLite to release a lock. A controlled temporary database reproduced the immediate failure with the default connection. With the bounded wait the write succeeded after the lock was released. All six tests in the two files passed together. Fixture sizes, application code, expected values and assertions are unchanged.
