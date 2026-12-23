# 05 · Hold the job

**1:51** · Owners reviewing the Factory grid and teams implementing refresh · No prior setup required

[Watch the film](05-hold-the-job.mp4) · [Explore scenes](slides.html) · [Voice only](05-hold-the-job.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

A pointer stays still. Square 91 changes from a failed review to a successful test.

## Learning objectives

- Keep a dated sample stable during inspection.
- Interpret counts drawn from the latest hundred jobs and from all finished work.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Did the failed review recover under the pointer? | A new arrival shifted the failed review to position 90. The job now at 91 is a different entry. |
| How can five and nine both be right? | Five failures are in the recent hundred. Nine are in all 124 finished jobs. Filter the chosen sample after selecting it. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:08 | Ninety-one | [Position 91](slides.html?slide=1) | [Tutti · Before refresh](../../research/mission-control/tutti/inspection-before.png) · [Tutti · After refresh](../../research/mission-control/tutti/inspection-after.png) |
| 0:08–0:17 | Ninety-one | [One place to the left](slides.html?slide=2) | Animated example |
| 0:17–0:26 | Ninety-one | [Same pointer, different record](slides.html?slide=3) | Animated example |
| 0:26–0:37 | Ninety-one | [Public lookalikes](slides.html?slide=4) | Animated example |
| 0:37–0:46 | A deliberate hold | [Hold the sample](slides.html?slide=5) | Animated example |
| 0:46–0:55 | A deliberate hold | [Show latest](slides.html?slide=6) | Animated example |
| 0:55–1:01 | Which hundred? | [Two counts of failure](slides.html?slide=7) | [Tutti · Factory](../../research/mission-control/tutti/factory.png) |
| 1:01–1:11 | Which hundred? | [Choose the sample first](slides.html?slide=8) | Animated example |
| 1:11–1:23 | Which hundred? | [Nine of 124 finished jobs](slides.html?slide=9) | Animated example |
| 1:23–1:33 | Which hundred? | [Two success rates](slides.html?slide=10) | Animated example |
| 1:33–1:41 | Which hundred? | [Four empty states](slides.html?slide=11) | Animated example |
| 1:41–1:48 | Which hundred? | [A dated selection](slides.html?slide=12) | Animated example |
| 1:48–1:51 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/jobs.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

Two entries can have identical public details. Keep a held sample within the authorized session and clear it when access ends.

## References and verification

[Stationary pointer](../../research/mission-control/tutti.md#what-changes-under-a-stationary-pointer) · [Count definitions](../../research/mission-control/charts.md#watch-the-denominator) · [Inspection proposal](../../research/mission-control/changes.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/05-hold-the-job
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
