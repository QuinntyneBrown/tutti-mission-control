# 064 — Run one standalone prompt and recover its receipt

**Status:** Completed · **Type:** Design · **Journey:** J01

## Goal

Show what Run will authorize, who can claim it and how to recover an uncertain submission without starting a second job.

## Requirements and design

[Owner journeys](../journeys.md) · [Acceptance criteria](../specs/L2.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [HTML gallery](../mocks/index.html)

L2-001 AC5 and AC11, L2-002 AC1–4 and AC7, L2-004 AC6, AC8–9 and AC13, L2-005 AC8–10 and AC14, L2-006 AC4, AC7–11, AC17 and AC18 apply.

Use [Authorize work](../detailed-designs/boards/authorize-work/README.md) and [New job](../mocks/dialogs/job/default.html). Start with Any eligible. Preserve the exact prompt and derive the title from its first nonblank line. The service validates a named assignment. Any eligible can enter Ready before the first pairing.

## Verification

Follow the [definition of done](../definition-of-done.md). Check whitespace, prompt review, consent, explicit assignment, an offline receipt, restoration of an unchanged retry and inspection of a conflicting retry.

[Iterations 0256–0308](../design-iterations/064-jobs.md) and the [acceptance test](../../tests/owner-work-design.test.mjs) cover this change. The missing prompt control failed first. The current walkthrough changes three inputs on a pending retry, restores the original request, resolves a conflict and confirms that a new form gets its own request and work numbers. The service accepts unassigned prompts before pairing. The original no-target gate in review 059 was corrected.

Magic Patterns built and type-checked all three views. The prototype and HTML passed the seven-width dialog check and the request walkthrough. Chromium passed 1,612 layout checks and 248 axe scans. In a clean comparison, 363 of 372 pairs matched byte for byte. Nine differed by up to 11 edge pixels. A leading blank line now survives HTML parsing and was retested separately in both versions.
