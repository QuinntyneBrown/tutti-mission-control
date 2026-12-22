# Tutti Mission Control implementation plan

The three independent rules live in `core/` alongside their tests. The numbered issue files track the acceptance criteria and delivery status.

Use Node 24 ES modules with no dependencies. Export pure named functions, leave inputs unchanged and compare values exactly. Write table-driven tests first with `node:test` and `node:assert/strict`. Run each suite with `node --test` followed by its test path.

## 001 — Set initial status and release Backlog issues

L2-001 · `docs/issues/001-release.md` · `core/release.mjs` · `core/release.test.mjs`

- `export function initialStatus(type)` returns `Backlog` for `issue` and `Ready` for `job` or `workflow`.
- `export function release(status)` returns `Ready` only for `Backlog`. Each function throws `new Error(...)` on invalid input.
- Test all three types, explicit release and repeat release. Assert throws for missing, unknown and wrong-case values and every non-Backlog status.

## 002 — Check machine eligibility for Ready work

L2-002 · `docs/issues/002-claim.md` · `core/claim.mjs` · `core/claim.test.mjs`

- `export function eligible(issue, machine)` returns a boolean. Return `false` for any failed check, including missing or malformed machine credentials and unknown types.
- Require a stable nonempty string `machine.id`, boolean `machine.jobs` and a `machine.workflows` array whose entries each have a nonempty string `key`.
- Require `issue.status === 'Ready'` and either `issue.assignedTo === null` (Any eligible) or `issue.assignedTo === machine.id`.
- For `job` and released `issue`, require `machine.jobs === true`. For `workflow`, require a nonempty string `issue.workflowKey` equal to an advertised key. Treat the full versioned key as opaque.
- Test all three types with Any, matching and mismatched pins. Accept a permitted job with an empty catalog and a matching workflow with jobs disabled.
- Deny non-Ready work, omitted assignment, disabled jobs for either prompt type, stale versions, unknown types, missing fields, invalid field types and malformed catalog entries even alongside a match.

## 003 — Validate progress and terminal transitions

L2-003 · `docs/issues/003-progress.md` · `core/progress.mjs` · `core/progress.test.mjs`

- `export function transition(current, next)` returns `next` only for `Claimed` → `Running` or `Failed`, and `Running` → `Running` (progress), `Succeeded` or `Failed`.
- Throw `new Error(...)` otherwise. Test all 36 ordered pairs of the six statuses, with exactly five successes. Include missing and unknown values. Reject changes from terminal states, direct success from Claimed, retries and releases.

## Coordinator integration

- [004 · Private boards and transactional API](004-boards.md) Authenticate owners and scope access by board. Apply 001 on creation and explicit release as a prompt. Validate required workflow inputs against the last advertised catalog. Persist Any or a stable pin even offline.
  - Leave pinned work Ready while its target is offline. On poll, verify token scope and revocation, recheck 002 and conditionally change `Ready` to `Claimed` for one claimant in a single SQLite transaction.
  - Only the claimant may submit 003 updates. Record history and cap results. Never requeue interrupted claims automatically.
- [005 · Outbound connector](005-connector.md) Poll 004 over HTTPS with a revocable machine token. Enforce local allowlists and advertise keys and input metadata only. Never export definitions. Keep the Tutti owner API local. Assignment pins the claimant and Tutti’s factory schedules jobs.
- [006 · Responsive UI](006-web.md) Use 004 to save New Issue with title and description in Backlog and offer explicit release. Standalone New Job prompts and Run Workflow submissions enter Ready immediately. Show offline targets, history and results.
- [007 · Deployment and integration tests](007-delivery.md) Run `node --test core/*.test.mjs`. Exercise 004–006 together for board isolation, offline targeting, required inputs, competing claims, revocation, interrupted runs and result limits.
