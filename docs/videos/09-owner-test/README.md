# 09 · The owner test

**2:30** · Product designers and people planning the owner study · No prior setup required

[Watch the film](09-owner-test.mp4) · [Explore scenes](slides.html) · [Voice only](09-owner-test.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

All hundred marks fit. The smallest is under fourteen pixels across.

## Learning objectives

- Check focus, selection and available space across widths.
- Score the first deliberate action separately from time and confidence.

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| Can the owner make the right decision on a small screen? | The layout trial measures space and access. A matched study with owners is still needed to establish how often they get the decision right. |
| How should task time be compared? | Compare time among correct answers. Keep errors, abandonment, assistance and confident mistakes visible. |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
| 0:00–0:05 | The small screen | [A hundred marks](slides.html?slide=1) | Animated example |
| 0:05–0:16 | The small screen | [Twenty columns and ten](slides.html?slide=2) | [Tutti · Factory on a phone](../../research/mission-control/tutti/factory-phone.png) · [Tutti · Ten-column trial](../../research/mission-control/tutti/factory-reflow.png) |
| 0:16–0:27 | The small screen | [The height tradeoff](slides.html?slide=3) | Animated example |
| 0:27–0:38 | The small screen | [Find the selected entry](slides.html?slide=4) | Animated example |
| 0:38–0:51 | The controls | [Keyboard and focus](slides.html?slide=5) | [Tutti · Factory design](../../research/mission-control/tutti/factory-mock.png) |
| 0:51–1:03 | The controls | [Beyond the fill](slides.html?slide=6) | Animated example |
| 1:03–1:16 | The controls | [Fits the page, loses the task](slides.html?slide=7) | [ESA · ESTRACKnow on a phone](../../research/mission-control/screenshots/estrack-phone.png) · [Argo CD · Applications on a phone](../../research/mission-control/screenshots/argo-phone.png) · [NASA Open MCT 4.3.1 · Narrow plot view](../../research/mission-control/screenshots/open-mct-phone.png) |
| 1:16–1:28 | The controls | [Details and dates](slides.html?slide=8) | [NASA / JPL · DSN Now on a phone](../../research/mission-control/screenshots/dsn-phone.png) · [GitHub Status · Shorter period](../../research/mission-control/screenshots/status-phone.png) |
| 1:28–1:39 | Test the decision | [A proposed owner study](slides.html?slide=9) | Animated example |
| 1:39–1:49 | Test the decision | [The first deliberate opening](slides.html?slide=10) | Animated example |
| 1:49–1:56 | Test the decision | [Vary the evidence](slides.html?slide=11) | Animated example |
| 1:56–2:06 | Test the decision | [Order and accuracy](slides.html?slide=12) | Animated example |
| 2:06–2:15 | Test the decision | [What to check first](slides.html?slide=13) | Animated example |
| 2:15–2:26 | Test the decision | [The capacity decision](slides.html?slide=14) | Animated example |
| 2:26–2:30 | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/owner.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](../../research/mission-control/screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

All 24 Factory scan cases flagged the grid label. These are software checks. The proposed evaluation has no participant results yet.

## References and verification

[Phone layout trial](../../research/mission-control/tutti.md#phone-layout-trial) · [Evaluation plan](../../research/mission-control/evaluation.md) · [Priority and acceptance checks](../../research/mission-control/changes.md)

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

```sh
film=docs/videos/09-owner-test
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
```
