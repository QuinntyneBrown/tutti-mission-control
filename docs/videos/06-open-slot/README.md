# 06 · The open slot

**2:09** · Operators deciding whether to dispatch a job · No prior setup required

[Watch the film](06-open-slot.mp4) · [Explore scenes](slides.html) · [Voice only](06-open-slot.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

An idle processor belongs to a paused machine. A busy peer reports room for work.

## Learning objectives

- Separate configured slots, accepting slots and known openings.
- Keep an expired source distinct from the user choosing another report.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Can the idle computer take this job? | The idle machine is paused. A peer reports an opening. Eligibility and the actual executor still need checking. |
| Where did the failed review go? | The selected report expired. The dashboard kept the filter but changed the ledger. The failure came back with the original report. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:06 | Ready for what? | [An idle processor](slides.html?slide=1) | Animated example |
| 0:06–0:16 | Ready for what? | [A peer that accepts work](slides.html?slide=2) | Animated example |
| 0:16–0:26 | Ready for what? | [Five configured slots](slides.html?slide=3) | Animated example |
| 0:26–0:36 | Ready for what? | [The right executor](slides.html?slide=4) | Animated example |
| 0:36–0:46 | A change of source | [A chosen report](slides.html?slide=5) | [Tutti · Chosen report](../../research/mission-control/tutti/source-selected.png) |
| 0:46–0:56 | A change of source | [One second past expiry](slides.html?slide=6) | [Tutti · After expiry](../../research/mission-control/tutti/source-expired.png) |
| 0:56–1:04 | A change of source | [The failure returns](slides.html?slide=7) | Animated example |
| 1:04–1:15 | A change of source | [An explicit source switch](slides.html?slide=8) | Animated example |
| 1:15–1:25 | A useful overview | [Three fixed stations](slides.html?slide=9) | [NASA / JPL · DSN Now](../../research/mission-control/screenshots/dsn-now.png) |
| 1:25–1:34 | A useful overview | [Synced and degraded](slides.html?slide=10) | [Argo CD · Applications](../../research/mission-control/screenshots/argo-cd.png) |
| 1:34–1:46 | A useful overview | [Same month, different scope](slides.html?slide=11) | [ESA · ESTRACKnow network](../../research/mission-control/screenshots/estrack-network.png) · [ESA · New Norcia](../../research/mission-control/screenshots/estrack-station.png) |
| 1:46–1:53 | A useful overview | [A fleet at scale](slides.html?slide=12) | [Datadog · Host Map](../../research/mission-control/screenshots/datadog-map.png) |
| 1:53–2:05 | A useful overview | [A record after recovery](slides.html?slide=13) | [OpenC3 COSMOS · Limits Monitor](../../research/mission-control/screenshots/openc3-limits.png) |
| 2:05–2:09 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/capacity.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

A missing free count prevents an exact fleet total. Adding reports from different sources could count the same machines twice.

## References and verification

[Capacity measures](../../research/mission-control/charts.md#capacity-is-a-separate-question) · [Source expiry](../../research/mission-control/tutti.md#did-a-failure-disappear-when-a-source-expired) · [Recommended states](../../research/mission-control/changes.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/06-open-slot
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
