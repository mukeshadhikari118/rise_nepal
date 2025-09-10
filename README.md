# Nepal Nation Building Feedback Portal (MVP)

Lightweight, mobile-first web app to collect constructive ideas for rebuilding Nepal.

## Run locally

Requirements: Node.js 18+

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Features (Phase 1)

- One-page submission form (<= 3 clicks)
- Categories with icons, 500-char text limit
- Optional fields: location, age group, occupation, contact, priority
- English/Nepali language toggle, high-contrast and large-text options
- Rate-limited backend (3 submissions/IP/hour)
- LokiJS storage with hourly JSON backups

## API

- POST `/api/feedback` — create submission
- GET `/api/stats` — totals by category
- GET `/api/health` — service status
- GET `/api/export.json|csv` — exports (require `x-export-token` if `EXPORT_TOKEN` set)

## Environment

- `PORT` (default 3000)
- `EXPORT_TOKEN` (optional; protects export endpoints)

## Deployment

- Serve via HTTPS/CDN (e.g., Cloudflare) for TLS, caching, gzip/brotli
- `app.set('trust proxy', 1)` is enabled for proxy-aware rate limiting

## Roadmap

- Phase 2: Voice input (60s), more languages (Maithili, Bhojpuri, Tharu, Newari), PWA offline queue
- Phase 3: Moderation tools, analytics dashboard, improved exports (CSV/PDF)
- Phase 4: Installable PWA, QR tracking, CDN hardening