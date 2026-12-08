# Deployment notes

## Required services

1. Next.js studio service.
2. Remotion render worker service.
3. Redis.
4. Shared persistent storage (MVP) or S3-compatible object storage (recommended).

## Environment

- `REDIS_URL`: Redis connection string shared by web and worker.
- `STORAGE_DIR`: persistent shared project/render directory.
- `PUBLIC_RENDER_URL`: externally reachable worker base URL used for MP4 links.
- `PORT`: worker HTTP port, default 4100.

## Android access

Expose the studio over HTTPS. Install it from the browser's “Add to Home screen” option after PWA service-worker support is completed. The responsive layout is designed for narrow touch screens; uploading audio uses the Android file picker.

## Offline policy

The browser may cache static UI assets and retain drafts in a future IndexedDB implementation. Upload and cloud render require connectivity. True offline Remotion rendering on Android is out of scope because the worker requires a Node/Chromium/FFmpeg runtime. Do not advertise offline MP4 export until a separately tested local rendering engine exists.

## Security checklist before public deployment

- Add authentication and project ownership checks to every API route.
- Add CSRF/origin protections where cookie auth is used.
- Add MIME sniffing and malware scanning for uploaded files; extension checks alone are insufficient.
- Add upload and render quotas, rate limiting, retention policies, and signed download URLs.
- Do not expose arbitrary filesystem paths or untrusted render props.
- Run worker containers as non-root with resource/time limits.
- Use HTTPS and secret management; never commit `.env`.
