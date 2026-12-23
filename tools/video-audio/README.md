# Recording the research voices

Run from the repository root with Node 24 and FFmpeg. The first command parses the script offline. The second submits one line at a time to the public [Qwen3 TTS](https://huggingface.co/spaces/Qwen/Qwen3-TTS) or [Kokoro](https://huggingface.co/spaces/Nymbo/Kokoro-TTS) Space on Hugging Face. Only use public scripts. No private machine or board information belongs in the text.

```sh
node tools/video-audio/speech.mjs docs/videos/01-still-two --dry-run
node tools/video-audio/speech.mjs docs/videos/01-still-two --synthesize
```

The host uses Ryan from Qwen’s custom voice model. The analyst uses the [Heart voice](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) at 0.97 speed. The script uses editorial spellings. [Pronunciations](pronunciations.json) apply to synthesis only. Each paragraph gets a separate take. The script never requests cloning.

The files in `docs/videos/.cache/voice` are keyed by the exact spoken text, voice and settings. A stopped session resumes from the first missing take. Respect the Space’s usage limits and availability. Voice generation can vary between runs. Check new takes and edit points by ear before replacing a release.
