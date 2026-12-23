# 081 — Watch the Mission Control research

**Status:** Completed · **Type:** Research · **Journey:** J02

## Goal

Give a busy owner a short narrated introduction, then let the team watch the evidence behind every finding in [study 060](../research/mission-control/README.md).

## Requirements and design

- Tell the story of a failure that leaves the active count unchanged. Follow the summary with eight chapters on coverage, replay, delay, inspection, capacity, chart interpretation, research execution and evaluation.
- Use moving diagrams, the actual study captures and an original three-dimensional treatment of the [five-node mark](../design-system/components/brand-lockup.html). Use motion to reveal the timing or identity of the record being discussed.
- Use Hugging Face speech APIs, the requested [Pixabay recording](https://pixabay.com/music/folk-port-of-spain-carnival-flow-330709/) and no captions. Publish the soundtrack only inside the edited films. Keep source audio downloads and intermediate frames out of Git.
- Distinguish measured software behavior, synthetic scenarios, reference designs, recommendations and future human tests. Retain the [study’s privacy boundaries](060-mission-control-research.md).
- This work documents the [monitoring journey](../journeys.md). It changes no application behavior, requirements or UI designs.

## Verification

Follow the [definition of done](../definition-of-done.md). Run offline checks of the scripts, cue order, source coverage and deliverables. Review the rendered frames and voice tracks. Probe and decode the finished films, check the mix and run the repository suite before publication.

The [script check](../../tests/research-film.test.mjs) failed before the speech generator existed. The [voice tool](../../tools/video-audio/speech.mjs) validates the text and estimates length offline. It sends only the spoken lines and voice settings to the selected public Hugging Face Space on explicit synthesis. Intermediate takes are ignored.

The [viewing order](../videos/README.md) maps each chapter to the experiment or comparison it explains. The index check first failed before the guide existed. The script checks cover all nine episodes, including the short summary.

The [soundtrack checks](../../tools/video-audio/test_mix.py) first failed without a mixer. Four cases now cover release timing, overlap, song boundaries and stereo limiting. An independent rebuild of the first mix reproduced the same 60 seconds of audio byte for byte.

The audio delivery check first failed with a missing MP3. All nine separate narration tracks are linked from the viewing order. The 110 individual readings were recorded through the Hugging Face APIs. Their edited durations total 18 minutes. The scripts and the source library stand on their own for readers who prefer text.

The [edit map](../../tools/video-build/edit.mjs) assigns each paragraph to a visual and each study image to a chapter. Its offline acceptance check failed before the edit existed. The [camera guide](../../tools/video-build/README.md) covers the 3D sets. Three frames of every camera were rendered and reviewed during development.

The clock test first failed without a release schedule. The [renderer](../../tools/video-build/render.mjs) now checks each of the 110 spoken cues across 32,400 frames. The stills review covered all nine films and included the failure row, the relative age of the two sources, the two denominators and the accessibility finding. The [delivery check](../../tools/video-build/review.mjs) decodes picture and sound and measures the finished mix.

The viewer test failed before the guide generator existed and caught a missing direct link to the second film. The [offline player](../videos/index.html) now supports film links even without JavaScript. The first delivery pairs [Still two](../videos/01-still-two/README.md) and [Which zero?](../videos/02-which-zero/README.md). The [browser check](../../tools/video-build/check-viewer.mjs) exercised all 18 scenes, keyboard movement, continuous playback, stopping after one episode and widths from 320 to 1430 pixels. Paused inspection moves the controls below the evidence.

[The same second](../videos/03-same-second/README.md) and [Before the start](../videos/04-before-the-start/README.md) cover the replay and wait fixtures. A frame check caught two fading values touching during the queue change. Each label now holds still while its number clears. The corrected export was decoded and checked again at 31.5 seconds.

[Hold the job](../videos/05-hold-the-job/README.md) and [The open slot](../videos/06-open-slot/README.md) illustrate sample identity, denominators and source expiry. The release scene pauses on the explicit switch before access ends. I checked that the vanished failure returns with the first source and that reported free slots remain separate from the fleet total.

[Hidden peaks](../videos/07-hidden-peaks/README.md) and [The hour](../videos/08-the-hour/README.md) show how averages, polling and overlapping work change a conclusion. Pause on the five-minute handoff chart to check the 10.501 seconds of gaps against the [measured first hour](../research/mission-control/run.md). All 355 observations found the three computers busy. All five slots were in use at 351 observations.

[The owner test](../videos/09-owner-test/README.md) closes the series with the phone layout tradeoff and a proposal for testing decisions with owners. The release test first found eight films. It now requires all nine, including every scene and transcript. The chaptered copy made from the lossless mixes matched the original master byte for byte. An independent comparison confirmed that the entire H.264 picture stream matches the nine films in sequence. A separate build using only the released films also passed the timing and audio review.

The [capture test](../../tests/film-viewer.test.mjs) first failed without a reference map. The [screenshot search](../videos/index.html#find) now maps every picture in the study to a frame in its explanation. The browser checks in Chrome and WebKit opened all 110 scenes, decoded every thumbnail and sought all 48 images. They also exercised the keyboard, phone layouts and continuous playback. A check at 320 pixels caught a two-line capture count. The label now stays together, and the seven NASA results keep their film and time on the same line.

All nine finished films decoded at 1920 × 1080 and 30 frames per second, with stereo audio and no subtitle tracks. The individual mixes measured −15.7 to −15.6 LUFS. The [assembled program](../../tools/video-build/README.md#assemble-one-chaptered-film) starts picture and sound together, has nine chapter markers and ends at exactly 18 minutes. All 32,400 presentation times fall on the expected frame boundaries. The repository build and tests passed.
