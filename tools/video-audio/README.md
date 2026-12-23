# Recording the research voices

Run from the repository root with Node 24 and FFmpeg. The first command parses the script offline. The second submits one line at a time to the public [Qwen3 TTS](https://huggingface.co/spaces/Qwen/Qwen3-TTS) or [Kokoro](https://huggingface.co/spaces/Nymbo/Kokoro-TTS) Space on Hugging Face. Only use public scripts. No private machine or board information belongs in the text.

```sh
node tools/video-audio/speech.mjs docs/videos/01-still-two --dry-run
node tools/video-audio/speech.mjs docs/videos/01-still-two --synthesize
```

The host uses Ryan from Qwen’s custom voice model. The analyst uses the [Heart voice](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) at 0.97 speed. The script uses editorial spellings. [Pronunciations](pronunciations.json) apply to synthesis only. Each paragraph gets a separate take. The script never requests cloning.

The files in `docs/videos/.cache/voice` are keyed by the exact spoken text, voice and settings. A stopped session resumes from the first missing take. Respect the Space’s usage limits and availability. Voice generation can vary between runs. Check new takes and edit points by ear before replacing a release.

## Score and mix

Use Python 3.12 in an isolated environment, FFmpeg with libmp3lame, the synthesized takes above and a local copy of [Port of Spain Carnival Flow by u_98673jp944](https://pixabay.com/music/folk-port-of-spain-carnival-flow-330709/). Set SONG to the downloaded MP3. The mixer checks its digest. Keep the recording outside the repository.

```sh
python3.12 -m venv docs/videos/.cache/env
. docs/videos/.cache/env/bin/activate
python -m pip install -r tools/video-audio/requirements.txt
python -B tools/video-audio/test_mix.py
python tools/video-audio/mix.py docs/videos/01-still-two --music "$SONG"
```

An episode gets a narration-only MP3. Its private build directory under `docs/videos/.cache/NN` gets a 48 kHz stereo master and the exact frame schedule for the animated shots. Use `--voice-only` in place of the music option to rehearse with dry narration. Repeat with another folder or several folders at once. Review fresh takes before replacing any previously mixed file.

The trailer runs for 28 bars. Its cuts land on a fixed grid, so a new reading that overruns a slot stops the build. The chapter edits follow the voices to the next beat. A short stereo air sweep and a mechanical click signal a change. The score dips under speech, with more space for the band on the last measure. On the original host take only, an audio fingerprint identifies an intake of breath to trim.
