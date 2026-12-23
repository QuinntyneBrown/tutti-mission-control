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

## Animation and delivery

Playback needs only the released files. For a build, use Node 24, FFmpeg with libx264 and AAC, FFprobe and the local fonts in the [design system](../../docs/design-system/assets/fonts). Install the pinned Skia drawing library separately. The main application has no dependency on the film tools.

```sh
npm ci --prefix tools/video-build
film=docs/videos/01-still-two
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
```

The check prints the cut list, validates the script against the released timing and checks each image reference. If present, a new mix in `docs/videos/.cache/NN` takes precedence over the release clock. The [cue checker](clock.mjs) also compares the exact words, order and timing of each section in a viewing deck.

Build the plates above and the [audio mix](../video-audio/README.md) first. Then make representative stills for each shot and for each change of reference image. Inspect the PNGs under `docs/videos/.cache/NN/stills` at full resolution. Use `--frames 81,135,440` for exact frame numbers. Add `--proofs docs/videos/.cache/proofs` to a stills command to substitute the nearest preview camera frame.

```sh
node tools/video-build/render.mjs "$film" --slides-only
node --expose-gc tools/video-build/render.mjs "$film" --no-captions
node tools/video-build/review.mjs "$film"
```

The renderer animates the data and the transitions directly at 30 frames per second. The study images use their original proportions. The [studio](studio.mjs) composites the camera plates. [Instruments](instruments.mjs) draws the shared scales, labels and marks. Each topic has a separate module for its examples. One [paint library](paint.mjs) controls color, typography, movement and swipe timing.

The full build replaces the MP4 in the named folder after a successful encode. Use `--output` with another MP4 path to keep a comparison copy. The default is five threads and CRF 17. The films use two streams, H.264 picture and stereo AAC, with no captions. The transcript stays in `script.md`. When releasing a new mix, copy the matching clock from the cache into the film folder and update the viewing deck before delivery.

The [review command](review.mjs) works without the drawing library. It checks stream types, timing against the narration, frame count and file size. It decodes every frame and measures integrated loudness and true peak. Pass several film folders to check a batch. Listen to the result on speakers and headphones and inspect cuts through numbers, source changes and transitions.

## Offline player and viewing guides

An episode combines a local MP4 with a [reading guide](briefs.mjs), the [edit](edit.mjs) and a [release clock](clock.mjs). The HTML deck seeks inside the finished film, so paused examples match the animated charts. The spoken words in each cue are for integrity checks. They never appear over the picture. In the [player](../../docs/videos/index.html), the next episode starts automatically after the viewer starts the first one unless the viewer turns off **Play next film**.

After rendering or changing an episode, rebuild the guide and its poster from the MP4. Pass one or more two-digit numbers. The program includes all published scene decks. Keep the film links and durations in the [watch list](../../docs/videos/README.md) current.

```sh
node tools/video-build/guide.mjs 01 02
node --test tests/research-film.test.mjs tests/film-viewer.test.mjs
node tools/video-build/check-viewer.mjs
```

The last command uses the repository's Playwright dependency and an installed Google Chrome. Pass `--webkit` to run the same checks with a Playwright WebKit installation that supports H.264 and AAC. It runs offline, using a temporary browser with sound muted. It exercises playback, the next-film control, the link to every scene, the keyboard and the layout at phone and desktop widths. Set SCREENSHOTS to an existing local scratch directory to save the layout checks.

## Assemble one chaptered film

Use Node 24, FFmpeg with an AAC encoder and FFprobe. Choose a new destination outside the repository for the combined copy. A checkout with the nine MP4s and their release clocks is sufficient.

```sh
node tools/video-build/assemble.mjs "$HOME/Movies/Still two.mp4"
node tools/video-build/assemble.mjs "$HOME/Movies/Still two.mp4" --check
```

The first command copies the existing H.264 picture and encodes one continuous stereo track. The assembler clips each audio input to 1,600 samples per frame at 48 kHz, so encoder padding cannot accumulate between chapters. It uses the edit times of the original pictures and writes nine chapter markers. The second command checks an existing file without rewriting it.

For the production mix, pass `--use-mixes` and a new output path. This reads the lossless stereo WAVs in `docs/videos/.cache/NN` instead of decoding the released AAC streams. The local program was built this way. The individual films remain the delivery files in Git.

## Screenshot search

The [reference map](references.mjs) chooses a frame for each of the 48 pictures, including separate positions for images that share a voice cue. The summary montage and the repeated images in the research-method film do not count toward coverage. The index links to those frames through `?capture=`. A selected picture links to the original file below the paused image. Use `?slide=3` or `#shot-3` to inspect a whole scene. Scene numbering starts at one.

When the edit changes, update the reference map and rebuild every deck affected by the new cut. The browser check opens all 110 scene choices and 48 capture links directly. For a visual review, enable SCREENSHOTS and compare the credited source on each still with the result selected in the index.
