# Still two · picture department

The [edit](edit.mjs) pairs each narrated paragraph with a visual and IDs from the [study gallery](../../docs/research/mission-control/captures.js). The full series covers 48 different captures. There is an additional fast edit for the 60-second summary. The timing input comes from the [mixer](../video-audio/README.md). Chapter openings share the first spoken take with the first diagram. The last camera cut gives the band room to finish.

## Making the physical instruments

[The Blender model](optics.py) constructs each part in world space, including beveled bezels, knurling, the engraved time scale, lenses, an independent sweep hand and a five-node ring. The other sets use mechanical keycaps, a bank of sliders and a row of moving bars. Those sets are illustrations. Measured quantities appear in the accompanying diagrams. The lighting uses rectangular softboxes and a colored rim light. Each camera has a moving focus plane.

From the repository root, use Blender 5.3 with Cycles. The renderer selects a supported GPU when available. Pass `--cpu` after the separator to use the CPU. The first kernel build can take several minutes.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/video-build/optics.py -- \
  --shot top --proof --scale 55 --samples 7 --output docs/videos/.cache/proofs
```

Check frame 0, 75 and 150 of each camera. Use another output root for the continuous 30 fps sequences. Existing frames are skipped. After a material or camera change, choose an empty destination.

```sh
for shot in macro top ring needle dots slots wave
do
  blender -b --factory-startup --python-exit-code 1 -P tools/video-build/optics.py -- \
    --shot "$shot" --samples 12 --output docs/videos/.cache/plates
done
```

For a shorter build use inclusive `--first` and `--last` bounds from the following table. Render all frames between those bounds. GPU results may differ slightly from CPU results.

| Set | Frames | Films |
| --- | --- | --- |
| macro | 0–103 | 01, 02 |
| top | 0–149 | 01, 08 |
| ring | 32–120 | 03 |
| needle | 10–90 | 04 |
| dots | 8–146 | 05, 09 |
| slots | 16–104 | 06 |
| wave | 6–101 | 07 |
