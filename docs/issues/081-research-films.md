# 081 — Watch the Mission Control research

**Status:** Open · **Type:** Research · **Journey:** J02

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
