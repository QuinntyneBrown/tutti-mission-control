# 04 · Before the start

## Six minutes and forty-five seconds

Four hundred and five seconds to start a job. Do we buy another computer?

In our test, the Live table showed a single wait. Open the events and two very different intervals appear.

For four minutes and forty-five seconds, the job was blocked. Then it entered the queue. Two minutes later, it started.

Both phases count as waiting. Only the last two minutes were queued. Five minutes into the story, the queue clock reads just fifteen seconds.

Remove the queue entry. We still know the total. Both individual durations become unknown. A retry, a cancellation or a second block needs its own history.

## The right drawing

Buildkite puts phases on one scale. A dispatch segment needs an assignment time. Adding a parent bar to its own children would count work twice.

Argo shows four branches joining. GitHub folds completed work into a count. Follow the unfinished branch. Spacing between boxes tells you nothing about duration.

Airflow lines up the same task across runs, then shows which steps depended on it. A downstream block can share one cause with several others.

Those views require real task identities and dependency links. An anonymous Factory row gives us much less. Even the connector claiming work can differ from the executor.

## Evidence for a decision

Ten jobs could be waiting with zero starts. A chart of completed waits would be empty. Show open ages alongside completed durations.

Ray prints counts beside progress. If the workflow can add jobs, date the total. Keep canceled attempts out of completed waits, and make earlier attempts available.

Ask for the scheduler's reason on this attempt. A shortage reported for a different attempt can't explain this one.

Even a matching report establishes a shortage at one instant. The time another computer could have saved is still an open question.
