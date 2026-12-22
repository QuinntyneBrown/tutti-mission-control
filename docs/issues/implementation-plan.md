# Mission Control implementation plan

[026 and its ordered checklist](026-mission-control.md) replace the Node plan retired by [014](014-remove-implementation.md). Estimates are engineering days. The order gives a serial path through the work. Independent tracks may start at the prerequisites below.

| Issues | Start after | Demonstration |
| --- | --- | --- |
| 027 | Protocol tool available locally | A TypeScript job round-trips through .NET and SQLite after restart. |
| 028–031 | 027 | An authenticated owner can switch private boards, run a job, recover a receipt and release a draft. |
| 032–038 | 031 | Two paired workers compete for authorized work. Follow the winner through local Tutti and recover after interruption. |
| 039–042 | 036 | Collect private observations and follow counts, events and machines through a disconnect. |
| 043–045 | 042 | Replay an offline run across windows, then refresh Live before dispatch resumes. |
| 046–048 | 044 | Edit dashboard tiles in both modes and restore each board independently. |
| 049–050 | 029 for local access, all tracks for release | Install behind local HTTPS and recover a private board from backup. |

## Protocol ownership

Use [tutti-protocol](https://github.com/QuinntyneBrown/tutti-protocol) to generate C# and Angular messages, validation and serializers from the same versioned definition. Keep generated packages in source control until published packages are available. Regenerate both together, review the diff and verify interoperability on synthetic data. Never hand-edit generated files. Keep board-specific commands separate from Tutti wire packets. Bind the connector to upstream definitions as they become available.

## Delivery gate

Start each slice with the linked requirements and an observable failure. Follow the [definition of done](../definition-of-done.md), including the [view matrix](../detailed-designs/README.md#magic-patterns-view-map) for Angular changes. Keep unfinished paths inaccessible. Run npm test and affected builds, then publish and verify one green commit before continuing. Revert a slice independently while retaining private data.
