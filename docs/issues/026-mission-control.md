# 026 — Build Mission Control with Angular and .NET

**Status:** Completed · **Type:** Epic · **Journey:** J01, J02 · **Effort:** 70 days

## Goal

Dispatch work privately, follow execution live and review it offline. Deliver each numbered slice independently using the [implementation plan](implementation-plan.md).

## Requirements

[Dispatch, access, telemetry and review](../specs/L2.md)

## Design

[Feature and view map](../detailed-designs/README.md)

## Slices

- [x] [027 Persist standalone jobs and recover receipts](027-job-receipts.md)
- [x] [028 Authenticate remote owners](028-owner-session.md)
- [x] [029 Open and create private boards](029-boards.md)
- [x] [030 Run a job from the board](030-run-job.md)
- [x] [031 Save and release a draft](031-drafts.md)
- [x] [032 Pair and revoke a connector](032-pairing.md)
- [x] [033 Advertise permissions and pin work](033-targets.md)
- [x] [034 Run an advertised workflow](034-workflow.md)
- [x] [035 Claim the oldest eligible item](035-claim.md)
- [x] [036 Follow claimant history](036-progress.md)
- [x] [037 Submit approved work to local Tutti](037-connector.md)
- [x] [038 Recover interrupted submissions](038-recovery.md)
- [x] [039 Archive authorized observations](039-observations.md)
- [x] [040 Show live counts and machines](040-live.md)
- [x] [041 Trace delays and faults](041-events.md)
- [x] [042 Resume bounded live reads](042-resume.md)
- [x] [043 Load historical intervals](043-interval.md)
- [x] [044 Synchronize playback and return to Live](044-playhead.md)
- [x] [045 Replay across windows in either direction](045-continuous.md)
- [x] [046 Edit and restore board layouts](046-layout.md)
- [x] [047 Add registered tile instances](047-registry.md)
- [x] [048 Configure metrics independently](048-metrics.md)
- [x] [049 Serve a trusted local owner](049-local-owner.md)
- [x] [050 Verify installation and recovery](050-delivery.md)
- [x] [053 Open the local Mission Control board without sign-in](053-local-access.md)
- [x] [054 Show Tutti factory peers in Mission Control](054-factory-peers.md)
- [x] [055 Show live factory activity on the dashboard](055-factory-activity.md)
- [x] [056 Pair a Windows connector over private HTTPS](056-private-pairing.md)
