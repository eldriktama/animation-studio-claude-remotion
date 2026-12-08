# Animation Studio — Claude + Remotion

Mobile-first animation production workspace for Android browsers. Claude's skills direct the creative workflow; the web app stores a project and voice-over; a Remotion worker renders an MP4.

## What is included

- `claude-animation-production-director/`: original uploaded master skill and its specialist reference library, preserved.
- `skills/animation-studio-director/`: studio-specific workflow skill: theme → concept/script → storyboard/assets → VO handoff → Remotion render/QC.
- `examples/`: the two original JSON production files, preserved as sample preset/project data.
- `apps/studio/`: Next.js mobile-first PWA-ready web interface and project/audio/render API.
- `workers/render/`: Remotion composition and BullMQ render worker.
- `infra/`: Docker Compose for Redis and the two application services.

## User workflow

1. In Claude, activate `animation-studio-director` and provide only a theme.
2. Claude creates concept, copy-ready Indonesian VO script, storyboard and asset prompts.
3. Open the studio on Android, create the project, paste/save the VO script.
4. Copy the script, create the VO audio with your voice tool, and upload MP3/WAV/M4A/AAC/OGG.
5. Start render. The worker produces MP4 and the app provides the download link.

The skill is the creative director; the app is the project/audio/render interface. Claude.ai does not automatically control a separately hosted app unless an MCP server or other supported integration is deployed and connected. This repository currently includes the skill handoff and web API, not a preconfigured Claude.ai MCP connection.

## Development

Requirements: Node.js 20.11+, npm, Docker.

```bash
cp .env.example .env
npm install
docker compose -f infra/docker-compose.yml up -d redis
npm run dev
```

In another terminal:

```bash
npm run worker
```

Open `http://localhost:3000`. For local worker rendering, set `STORAGE_DIR` to the same shared storage directory for both web and worker processes. The defaults resolve to the repository's `storage/` directory when started from their workspace folders.

## Production deployment

Deploy the web app and render worker as separate Node services with:

- Shared Redis connection (`REDIS_URL`).
- Shared persistent storage volume for the MVP, or replace storage adapter with S3-compatible object storage.
- Public worker URL (`PUBLIC_RENDER_URL`) reachable by the browser for MP4 downloads.
- `STORAGE_DIR` mounted at the same logical path in both services.
- Worker with Remotion-compatible Chromium system dependencies and FFmpeg.
- Authentication, per-user authorization, upload scanning, rate limits, quotas and signed download URLs before public launch.

See `docs/architecture.md` and `docs/deployment.md`.

## Important scope and limitations

This is a functional MVP scaffold, not a finished commercial production platform. Current Remotion composition animates narrative typography cards and includes the uploaded VO. It does not yet call image/video generation providers, generate original scene artwork, create word-level timestamps, or automatically invoke Claude from the web app. The existing skill generates those creative plans/prompts; provider adapters and a Claude MCP integration are planned follow-on work.

Offline: the UI is PWA-ready, but the repository does not yet include a complete offline service worker/local project database. Final Remotion rendering is designed for a cloud/server worker; Android Chrome is not a reliable environment for full Remotion rendering offline.

## Original source material
The two supplied archives are included in this repository. Their sample project settings remain editable and are not hardcoded as universal requirements.
