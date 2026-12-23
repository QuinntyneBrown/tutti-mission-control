# 01 · Still two

**1:00** · Product owners and the team deciding what to build first · No prior setup required

[Watch the film](01-still-two.mp4) · [Explore scenes](slides.html) · [Voice only](01-still-two.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

One job fails as another starts. The count never moves.

## Learning objectives

- Identify the blind spot in a flat total.
- Name the five changes an owner could use to check a reading and act on it.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Two jobs are running. Which one just failed? | B failed while C started. D continued. The line stays at two because the changes occurred at the same instant. |
| Where should a jump to a fault land? | Reveal the actual failed event and the other report at that instant. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:09 | On the clock | [Two jobs running](slides.html?slide=1) | Animated example |
| 0:09–0:19 | On the clock | [A failure below the fold](slides.html?slide=2) | [Tutti · Review](../../research/mission-control/tutti/review.png) |
| 0:19–0:30 | On the clock | [The study](slides.html?slide=3) | [Full gallery](../../research/mission-control/index.html) |
| 0:30–0:39 | Five changes | [Freshness, events and delay](slides.html?slide=4) | Animated example |
| 0:39–0:51 | Five changes | [Selection and capacity](slides.html?slide=5) | Animated example |
| 0:51–0:56 | Still two | [C and D](slides.html?slide=6) | Animated example |
| 0:56–1:00 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/priorities.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

The flat line comes from a controlled replay. It demonstrates a risk. Its frequency on live boards is unknown.

## References and verification

[Five changes](../../research/mission-control/changes.md) · [Replay the tie](../../research/mission-control/examples.html#fault) · [Research method](../../research/mission-control/run.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/01-still-two
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
