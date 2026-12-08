# Architecture

```text
Claude conversation + animation-studio-director skill
    ├── Theme → concept → copy-ready VO script
    ├── Specialist selection from preserved reference library
    ├── Storyboard / asset prompts / Remotion project JSON
    └── User copies script and generates VO externally
                         │
                         ▼
Android browser / Next.js Studio
    ├── Create project (theme/title)
    ├── Save VO script
    ├── Upload voice-over (MP3/WAV/M4A/AAC/OGG)
    └── Enqueue render job
             │             │
             ▼             ▼
        Project JSON     Redis / BullMQ
                            │
                            ▼
                     Remotion worker
                     ├── Compose animation
                     ├── Mix uploaded VO
                     └── Encode MP4 H.264
                            │
                            ▼
                    Persistent render storage
                            │
                            ▼
                    MP4 download URL
```

## Boundaries

- Claude Skill: creative reasoning and production direction. It is not itself a media renderer.
- Studio web app: project state, script editing, audio upload, job submission, render status and download UI.
- Render worker: Node.js + Remotion + Chromium/FFmpeg-compatible runtime. Not run in Android browser.
- Redis: job queue. MVP project and render storage uses a shared filesystem volume; object storage is the production replacement.
- Providers: no image/video/audio generation provider is currently configured. The skill outputs prompts and marks assets pending until a provider adapter is installed.

## Render composition

The current `AnimationStudio` composition turns beat narration (or script sentences when no beats are supplied) into animated typography cards, with the uploaded voice-over as the audio track. A later version should map storyboard assets and timing to layered Remotion scenes, add subtitle word timestamps, sound design, and transitions.
