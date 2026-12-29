# Resume live updates and bound history reads

## Overview

The owner follows a dashboard across network interruptions. A snapshot pairs current board state with a sequence number. A cursor identifies the last position the dashboard has applied. This lets the owner resume without counting a job twice.

## Description

The connected summary shows the connection label alone on desktop and in the compact phone control. The last successful update is available in connection details in the prototype. The Angular dashboard shows the time during an interruption if it has a successful refresh to report.

**Reconnecting** retains the last successful UTC update and suspends commands. Retry resumes a valid cursor or loads a replacement snapshot. The client checks the authorized subscription and refreshes targets before enabling commands. If Return to live fails, **Refresh failed** keeps the playhead and prior Live filters for another attempt. Session loss instead clears private data and invokes [owner authentication](../../access/authorize-owner/README.md).

The Angular `DashboardFeed` shares a subscription by board, authorized session, selected sources, series and filters. Each tile receives a read-only signal. Closing the last consumer releases the subscription. Switching boards clears prior state.

`FeedEndpoints` verifies access for snapshots and subsequent updates. `DeliveryService` reads the snapshot and high-water sequence in one SQLite read transaction. It reads committed records after that sequence before waiting for further changes. Each wake-up reads again from the last position. A filtered batch includes the position scanned so a skipped unrelated event causes no gap.

`Cursor` binds the position to its board and selection. The client ignores duplicate deliveries and advances only after applying a complete batch. An expired position triggers a replacement snapshot. The live transport and resume period remain `<TO SUPPLY>`.

For historical pages, the first query fixes a maximum delivery sequence. Later pages reuse it and resume after the last observation time and sequence pair. This keeps late arrivals outside an in-progress traversal. A changed selection cancels old requests, releases prior pages and rejects delayed responses by selection generation.

The archive returns full samples or one minimum, maximum and last value per populated bucket per series. Buckets include their start and exclude the next start. The final bucket includes the requested end. The preceding baseline stays separate. Events retain individual timestamps at both resolutions.

### 045 · Replay across windows in either direction

Keep a single adjacent interval in the selected direction, with an independent generation check. Swap at the boundary and evict the previous window. Pause on failure and retry from the visible edge.

## Requirements

The [specification](../../../specs/L2.md) defines the acceptance criteria.

| L2 ID | Refines (L1) | Requirement |
| --- | --- | --- |
| `L2-014` | `L1-006` | The dashboard must avoid duplicate subscriptions, recover missed updates and limit historical reads to the requested scope. |

## Diagrams

The owner follows a dashboard across network interruptions.

![System context — Resume live updates and bound history reads](diagrams/c4-context.png)

The Angular dashboard uses the Mission Control API to load snapshots and bounded updates.

![Containers — Resume live updates and bound history reads](diagrams/c4-container.png)

`FeedEndpoints` verifies access before `DeliveryService` processes the request.

![Components — Resume live updates and bound history reads](diagrams/c4-component.png)

`DeliveryService` uses `Cursor` to represent a board and selection bound to a delivery position.

![Class structure — Resume live updates and bound history reads](diagrams/class-structure.png)

A snapshot at 40 and a subsequent read after 40 include changes committed during setup.

![Resume stream — Resume live updates and bound history reads](diagrams/sequence-resume-stream.png)

Three matching tiles share a single source until the final tile closes.

![Share subscription — Resume live updates and bound history reads](diagrams/sequence-share-subscription.png)

A fixed history boundary keeps pages stable. The dashboard discards results for replaced filters.

![Page history — Resume live updates and bound history reads](diagrams/sequence-page-history.png)
