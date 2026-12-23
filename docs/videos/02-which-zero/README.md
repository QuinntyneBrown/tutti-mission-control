# 02 · Which zero?

**1:47** · People building or reading a Live tile · No prior setup required

[Watch the film](02-which-zero.mp4) · [Explore scenes](slides.html) · [Voice only](02-which-zero.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

A current timestamp lends its credibility to an old count.

## Learning objectives

- Separate a reported zero from a missing metric.
- Apply the source age rule before adding counts and preserve late samples in observation order.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Which zero came from a measurement? | The fresh source measured zero active jobs. Neither source measured waiting jobs. The board should name the missing measurement. |
| What changes after 120 seconds? | A source qualifies at the boundary. One second later it is stale. The underlying job could still be running. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:08 | A fresh timestamp | [A current reading?](slides.html?slide=1) | [Tutti · All sources](../../research/mission-control/tutti/counts-all.png) |
| 0:08–0:16 | A fresh timestamp | [The six-minute reading](slides.html?slide=2) | [Tutti · First source](../../research/mission-control/tutti/counts-first.png) |
| 0:16–0:23 | A fresh timestamp | [A measured zero](slides.html?slide=3) | [Tutti · Second source](../../research/mission-control/tutti/counts-second.png) |
| 0:23–0:32 | A fresh timestamp | [Where the tile got its numbers](slides.html?slide=4) | Animated example |
| 0:32–0:40 | One second later | [The boundary at two minutes](slides.html?slide=5) | Animated example |
| 0:40–0:47 | One second later | [Age by source](slides.html?slide=6) | Animated example |
| 0:47–0:56 | One second later | [A partial total](slides.html?slide=7) | Animated example |
| 0:56–1:04 | One second later | [Error, absence and zero](slides.html?slide=8) | Animated example |
| 1:04–1:12 | What silence means | [Late observations](slides.html?slide=9) | Animated example |
| 1:12–1:21 | What silence means | [Samples and intervals](slides.html?slide=10) | [Grafana Play · Status history](../../research/mission-control/screenshots/grafana-samples.png) · [Grafana Play · State timeline](../../research/mission-control/screenshots/grafana-timeline.png) |
| 1:21–1:33 | What silence means | [A state can persist](slides.html?slide=11) | Animated example |
| 1:33–1:43 | What silence means | [A path to the observation](slides.html?slide=12) | Animated example |
| 1:43–1:47 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/time.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

A quiet state stream can be healthy. Check contact independently and apply an age policy appropriate to the metric.

## References and verification

[Two-source test](../../research/mission-control/tutti.md) · [Coverage experiment](../../research/mission-control/examples.html#coverage) · [State and sample charts](../../research/mission-control/charts.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/02-which-zero
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
