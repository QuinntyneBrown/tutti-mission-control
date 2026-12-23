# 07 · Hidden peaks

**2:09** · Chart designers and owners comparing performance · No prior setup required

[Watch the film](07-hidden-peaks.mp4) · [Explore scenes](slides.html) · [Voice only](07-hidden-peaks.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

The mean is five. So is the last value. The peak was nine.

## Learning objectives

- Recover extremes with a range and the final observation.
- Compare like tasks, define the cohort and keep missing jobs visible.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| What disappears when four readings become one average? | The mean hides a peak of nine. A range restores the extremes but cannot recover the order of the two middle readings. |
| Why did the average move from 3.8 to 18.2 seconds? | The second group contains more reviews. The duration of each task type stayed fixed. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:07 | Four readings | [The peak was nine](slides.html?slide=1) | Animated example |
| 0:07–0:14 | Four readings | [Reverse the middle pair](slides.html?slide=2) | Animated example |
| 0:14–0:23 | Four readings | [A range and a last value](slides.html?slide=3) | Animated example |
| 0:23–0:33 | Four readings | [The reading before the window](slides.html?slide=4) | Animated example |
| 0:33–0:43 | The tail | [Seven jobs, five observations](slides.html?slide=5) | Animated example |
| 0:43–0:54 | The tail | [One long wait](slides.html?slide=6) | Animated example |
| 0:54–1:05 | The tail | [Comparable distributions](slides.html?slide=7) | [Honeycomb · Duration comparison](../../research/mission-control/screenshots/honeycomb-histogram.png) · [Honeycomb · Investigate](../../research/mission-control/screenshots/honeycomb-investigate.png) |
| 1:05–1:16 | The tail | [Who enters the sample?](slides.html?slide=8) | Animated example |
| 1:16–1:25 | The tail | [A measured interval](slides.html?slide=9) | [Perfetto · Area selection](../../research/mission-control/screenshots/perfetto-selection.png) · [Chrome DevTools · Duration](../../research/mission-control/screenshots/chrome-range.png) |
| 1:25–1:34 | The mix | [Nine tests, one review](slides.html?slide=10) | Animated example |
| 1:34–1:42 | The mix | [Nine reviews, one test](slides.html?slide=11) | Animated example |
| 1:42–1:54 | The mix | [Different time horizons](slides.html?slide=12) | [NOAA · Space Weather Prediction Center](../../research/mission-control/screenshots/noaa.png) |
| 1:54–2:05 | The mix | [One scale for both groups](slides.html?slide=13) | Animated example |
| 2:05–2:09 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/analysis.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

Five observed waits describe only five of seven jobs. A pending job and a missing start require different treatment.

## References and verification

[Peak experiment](../../research/mission-control/examples.html#peak) · [Measured waits and cohorts](../../research/mission-control/charts.md) · [Owner tasks](../../research/mission-control/evaluation.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/07-hidden-peaks
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
