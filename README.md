# Animation Studio — Claude + Remotion

Mobile-first animation production workspace for Android browsers. Claude's skills direct the creative workflow; the web app stores a project and voice-over; a Remotion worker renders an MP4.

## What is included

- `claude-animation-production-director/`: original uploaded master skill and its specialist reference library, preserved in the source package.
- `skills/animation-studio-director/`: studio-specific workflow skill: theme → concept/script → storyboard/assets → VO handoff → Remotion render/QC.
- `examples/`: original JSON production files, preserved as sample preset/project data.
- `apps/studio/`: Next.js mobile-first web interface and project/audio/render API.
- `workers/render/`: Remotion composition and BullMQ render worker.
- `infra/`: Docker Compose for Redis and application services.

## User workflow

1. In Claude, activate `animation-studio-director` and provide a theme.
2. Claude creates a concept, copy-ready Indonesian VO script, storyboard and asset prompts.
3. Open the studio on Android, create a project, and paste/save the VO script.
4. Generate VO audio with your voice tool, then upload MP3/WAV/M4A/AAC/OGG.
5. Start rendering. The worker produces an MP4 and the app provides its download link.

The skill is the creative director; the app is the project/audio/render interface. Claude.ai does not automatically control a separately hosted app unless an MCP server or another supported integration is deployed and connected. This project includes the skill handoff and web API, not a preconfigured Claude.ai MCP connection.

## Development

Requirements: Node.js 20.11+, npm, Docker.

```bash
cp .env.example .env
npm install
docker compose -f infra/docker-compose.yml up -d redis
npm run dev
```

In another terminal run `npm run worker`, then open `http://localhost:3000`.

## Production deployment

Deploy the web app and render worker as separate Node services with shared Redis, shared persistent storage, a public worker URL, and Remotion-compatible Chromium dependencies plus FFmpeg. Add authentication, authorization, upload scanning, rate limits, quotas and signed download URLs before public launch.

See `docs/architecture.md` and `docs/deployment.md`.

## MVP limitations

The current Remotion composition animates narrative typography cards and includes uploaded VO audio. It does not yet call image/video generation providers, generate original scene artwork, create word-level timestamps, or automatically invoke Claude from the web app. Provider adapters and a Claude MCP integration remain follow-on work.

The UI is intended to be PWA-ready, but complete offline support and local project persistence are not included. Final rendering is designed for a cloud/server worker; Android Chrome is not a reliable environment for full Remotion rendering offline.

## Source package

This repository is the Git-tracked project location. The original specialist skill library and full implementation source need to be imported from the generated source archive before the repository is considered complete.
