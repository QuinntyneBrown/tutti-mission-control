# 04 · Before the start

**2:04** · Operators diagnosing delays and people considering another machine · No prior setup required

[Watch the film](04-before-the-start.mp4) · [Explore scenes](slides.html) · [Voice only](04-before-the-start.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

A six-minute delay looks like a capacity problem until the waiting clock splits.

## Learning objectives

- Read blocked and queued time on a common scale.
- Recognize which evidence a claim about potential time savings still needs.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| How much of a 405-second wait was spent in the queue? | The first 285 seconds were blocked. The final 120 were queued. At five minutes only 15 seconds had been spent in the queue. |
| What survives a missing queue event? | The first block and the start still establish the total. The individual durations remain unknown. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:06 | Six minutes and forty-five seconds | [One long wait](slides.html?slide=1) | Animated example |
| 0:06–0:13 | Six minutes and forty-five seconds | [The Live view](slides.html?slide=2) | [Tutti · Live](../../research/mission-control/tutti/live.png) |
| 0:13–0:20 | Six minutes and forty-five seconds | [Blocked and queued](slides.html?slide=3) | Animated example |
| 0:20–0:29 | Six minutes and forty-five seconds | [At five minutes](slides.html?slide=4) | Animated example |
| 0:29–0:40 | Six minutes and forty-five seconds | [Without a queue entry](slides.html?slide=5) | Animated example |
| 0:40–0:50 | The right drawing | [Phases on one scale](slides.html?slide=6) | [Buildkite · Waterfall](../../research/mission-control/screenshots/buildkite-waterfall.png) · [Buildkite · Job detail](../../research/mission-control/screenshots/buildkite-detail.png) |
| 0:50–1:02 | The right drawing | [Parallel branches](slides.html?slide=7) | [Argo Workflows · Fan-out and join](../../research/mission-control/screenshots/argo-workflows.png) · [GitHub Actions · Run graph](../../research/mission-control/screenshots/github-actions.png) |
| 1:02–1:11 | The right drawing | [One cause, several blocks](slides.html?slide=8) | [Apache Airflow 3.1.5 · Grid](../../research/mission-control/screenshots/airflow-grid.png) · [Apache Airflow 3.1.5 · Run graph](../../research/mission-control/screenshots/airflow-graph.png) |
| 1:11–1:23 | The right drawing | [The executor matters](slides.html?slide=9) | Animated example |
| 1:23–1:33 | Evidence for a decision | [Ten open waits](slides.html?slide=10) | Animated example |
| 1:33–1:43 | Evidence for a decision | [A changing denominator](slides.html?slide=11) | [Ray · Task progress](../../research/mission-control/screenshots/ray-progress.png) |
| 1:43–1:50 | Evidence for a decision | [Match the scheduler report](slides.html?slide=12) | Animated example |
| 1:50–2:00 | Evidence for a decision | [Time saved remains unknown](slides.html?slide=13) | Animated example |
| 2:00–2:04 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/jobs.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

A matching scheduler report can establish a shortage at one instant. The time a faster machine might save requires further evidence.

## References and verification

[Wait experiment](../../research/mission-control/examples.html#wait) · [Live table](../../research/mission-control/tutti.md) · [Phase and dependency diagrams](../../research/mission-control/charts.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/04-before-the-start
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
