# 08 · The hour

**2:21** · People auditing the research and planning distributed work · No prior setup required

[Watch the film](08-the-hour.mp4) · [Explore scenes](slides.html) · [Voice only](08-the-hour.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

All 355 checks found three busy machines. The intervals tell a more precise story.

## Learning objectives

- Compute busy time from overlapping intervals without counting a machine twice.
- Distinguish a full slot, a busy computer and processor use.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Did all three machines work together for the entire hour? | The first full hour contained 10.501 seconds with fewer than three busy machines. All of those brief gaps fell between checks. |
| What does 99.81 percent measure? | The share of five configured slots occupied over that hour, including waiting inside a running job. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:07 | A real workload | [Three computers](slides.html?slide=1) | Animated example |
| 0:07–0:17 | A real workload | [All 68 succeeded](slides.html?slide=2) | Animated example |
| 0:17–0:28 | A real workload | [The evidence library](slides.html?slide=3) | [Full gallery](../../research/mission-control/index.html) |
| 0:28–0:36 | A real workload | [A compiled dashboard](slides.html?slide=4) | [Tutti · Live](../../research/mission-control/tutti/live.png) · [Tutti · Factory](../../research/mission-control/tutti/factory.png) |
| 0:36–0:46 | The first hour | [Five execution slots](slides.html?slide=5) | Animated example |
| 0:46–0:54 | The first hour | [355 snapshots](slides.html?slide=6) | Animated example |
| 0:54–1:04 | The first hour | [Between checks](slides.html?slide=7) | Animated example |
| 1:04–1:15 | The first hour | [Occupied slot time](slides.html?slide=8) | Animated example |
| 1:15–1:25 | The first hour | [Six incomplete signals](slides.html?slide=9) | Animated example |
| 1:25–1:39 | The first hour | [An overlap of 45 seconds](slides.html?slide=10) | [Dask · Busy task stream](../../research/mission-control/screenshots/dask-busy.png) · [Dask · Sparse task stream](../../research/mission-control/screenshots/dask-gaps.png) |
| 1:39–1:49 | The full run | [A delayed start](slides.html?slide=11) | Animated example |
| 1:49–2:00 | The full run | [The whole run](slides.html?slide=12) | Animated example |
| 2:00–2:08 | The full run | [Two independent calculations](slides.html?slide=13) | Animated example |
| 2:08–2:18 | The full run | [What the snapshots missed](slides.html?slide=14) | Animated example |
| 2:18–2:21 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/study.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

The full run lasted nearly 78 minutes. The occupancy percentage refers to the first full hour. Six incomplete availability reads cannot establish an outage.

## References and verification

[Interval audit](../../research/mission-control/run.md) · [Interactive replay](../../research/mission-control/replay.html) · [Workflow records](../../research/mission-control/workflows/README.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/08-the-hour
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
