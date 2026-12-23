# 03 · The same second

**2:09** · People designing Review and investigating failures · No prior setup required

[Watch the film](03-same-second.mp4) · [Explore scenes](slides.html) · [Voice only](03-same-second.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

The clock hits the right second. The failed row lands 220 pixels below the panel.

## Learning objectives

- Distinguish a selected event from a selected time.
- Separate impact time, announcement time and the moment a record became available.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| What did Jump to fault leave off screen? | The failed row sits below the initial desktop view even though the playhead has found the correct time. |
| Can two events share the playhead? | Keep the clock fixed while choosing either record. A later success does not erase the failed attempt. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:06 | Two events | [The hidden failure](slides.html?slide=1) | Animated example |
| 0:06–0:14 | Two events | [Two changes at the same instant](slides.html?slide=2) | Animated example |
| 0:14–0:23 | Two events | [Delivery sequence](slides.html?slide=3) | Animated example |
| 0:23–0:34 | The landing | [Jump to fault](slides.html?slide=4) | [Tutti · Review](../../research/mission-control/tutti/review.png) |
| 0:34–0:43 | The landing | [The missing row](slides.html?slide=5) | Animated example |
| 0:43–0:53 | The landing | [A cursor and an event list](slides.html?slide=6) | [Yamcs Studio · Archive](../../research/mission-control/screenshots/yamcs-archive.png) · [NASA / JPL F´ · Events](../../research/mission-control/screenshots/fprime-events.png) |
| 0:53–1:02 | The landing | [One clock, two choices](slides.html?slide=7) | Animated example |
| 1:02–1:11 | One clock | [Keep the selection](slides.html?slide=8) | [NASA Open MCT 4.3.1 · Plot](../../research/mission-control/screenshots/open-mct-plot.png) · [NASA Open MCT 4.3.1 · Table](../../research/mission-control/screenshots/open-mct-table.png) · [NASA AMMOS · Rover dashboard](../../research/mission-control/screenshots/open-mct-rover.png) |
| 1:11–1:23 | One clock | [A visible playback mode](slides.html?slide=9) | [OpenC3 COSMOS · Telemetry Viewer](../../research/mission-control/screenshots/openc3-playback.png) |
| 1:23–1:35 | One clock | [A failed second attempt](slides.html?slide=10) | [AWS Step Functions · Execution events](../../research/mission-control/screenshots/aws-events.png) |
| 1:35–1:48 | One clock | [Impact and announcements](slides.html?slide=11) | [GitHub Status · Component history](../../research/mission-control/screenshots/github-status.png) |
| 1:48–1:59 | One clock | [What was known then?](slides.html?slide=12) | Animated example |
| 1:59–2:05 | One clock | [Recovery leaves a record](slides.html?slide=13) | Animated example |
| 2:05–2:09 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/time.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

Sequence preserves delivery order. It cannot establish cause or elapsed time between equal observation timestamps.

## References and verification

[Replay test](../../research/mission-control/tutti.md) · [Tie at 55 seconds](../../research/mission-control/examples.html#fault) · [Impact and updates](../../research/mission-control/charts.md#5-separate-the-incident-from-the-update)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/03-same-second
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
