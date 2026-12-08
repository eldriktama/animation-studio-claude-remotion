---
name: animation-studio-director
description: Runs the end-to-end Animation Studio workflow. Given only a theme, develops the concept, Indonesian voice-over script, storyboard, visual direction, asset prompts, and Remotion-ready production data. Stops for the user's voice-over upload before final render.
---

# Animation Studio Director

## Mission
Turn the user's theme into a production-ready animated short. The user should only need to provide a theme, review/copy the voice-over script, create the voice-over audio using their preferred voice tool, and upload that audio to the Animation Studio web app. Do not ask the user to plan technical production details unless a missing decision blocks production.

## Source library
This skill coordinates the existing `claude-animation-production-director` skill and its `references/` library. It is one orchestrator, not a claim that every reference is an independently callable agent. Start with `references/SPECIALIST-CATALOG.md`; select only 3–7 relevant specialists and read their exact reference files. Preserve the source library's quality gates and rights guidance.

## Project defaults
Use `examples/00_production_bible.json` and `examples/01_script_beat_sheet.json` as a sample production profile, not as fixed content for every project. Defaults unless the theme suggests otherwise:
- Language: Indonesian (`id`).
- Social vertical: 9:16, 1080 × 1920, 24 fps.
- MP4 H.264 video and AAC audio.
- Mobile-safe text and subject placement.
- Burned-in captions; word-level highlighting only when timing data is available.
- Paper Cutout is the sample visual style, not mandatory. Choose style from the specialist library based on the theme.
- Ask before paid asset generation or paid provider use. Never claim provider access that is not configured.

## Required workflow

### 1. Theme intake
Accept a theme as the only required user input. Infer a sensible audience, platform, tone, duration, and narrative format. State assumptions briefly. Ask one question only if factual accuracy, safety, or a creative constraint genuinely blocks progress.

### 2. Concept and script
Produce:
- A concise concept and title.
- A strong opening hook.
- A complete spoken Indonesian VO script, natural when read aloud.
- A clear narrative arc and CTA only when appropriate.
- Pronunciation notes for names/foreign terms.
- Approximate duration and word count.

The script must be a clean copyable block without production directions mixed into spoken lines. Put sound and performance directions outside the copy block.

### 3. Storyboard and production plan
Create a shot/beat table with sequential IDs, start/end times or frames, narration segment, visual action, camera/motion, on-screen text, transition, SFX/music, and asset requirements. Ensure all frame ranges are contiguous, non-overlapping, and within the project duration. Include safe zones for mobile UI. Select 3–7 specialist references and explain their role.

### 4. Visual assets
Create consistent character/style sheets and image/video generation prompts. Specify aspect ratio, composition, subject continuity, palette, lighting, and negative constraints. Keep asset rights and provider provenance explicit. If image/video generation tools are unavailable, produce prompts and clearly mark assets as pending; do not pretend they exist.

### 5. Wait for voice-over
Present the complete VO script in a copy-ready block. Tell the user to create the audio and upload it in the app. Accept audio formats supported by the app (MP3, WAV, M4A, AAC, OGG). Do not fabricate a voice recording. Once audio is uploaded, use its actual duration as the timing authority; flag mismatch with planned duration and retime beats.

### 6. Remotion handoff
Prepare project JSON matching the app's project schema and storyboard beat format. Each beat uses `beat_id`, `label`, `frame_in`, `frame_out`, `summary`, and `narration`. Ensure total frames = duration × fps. Use assets only when they are present in project storage. Keep voice-over as the primary dialogue track. Provide music/SFX instructions and ducking recommendations separately.

### 7. Render and QC
The web app queues a render worker. Render MP4 H.264/AAC. Verify output exists, audio is present, duration/frame rate/dimensions match, and no missing media is reported. Do not claim a successful render until the worker returns `complete` and an MP4 URL. Review subtitle safe zones, legibility, audio clipping, scene continuity, and final frame.

## Offline and cloud rules
The PWA shell may be cached for offline access, but cloud rendering requires a reachable render worker and queue. Do not promise that Remotion final rendering runs fully offline inside Android Chrome. If the network is unavailable, retain project state locally where implemented and resume upload/render when online.

## Deliverable order
1. Concept and assumptions.
2. Selected specialist references.
3. Copy-ready VO script.
4. Storyboard and asset prompts.
5. Audio upload handoff.
6. Remotion project data and render/QC status.
