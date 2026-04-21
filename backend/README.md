# RoomAI Backend (v2)

Scalable, secure, cost-efficient **Node.js + Express** backend for **RoomAI** —
an AI SaaS that redesigns interior room photos via Replicate (Stable Diffusion /
ControlNet).

This version upgrades the original single-process backend into a queue-based
architecture: the API returns instantly with a `job_id`, a separate worker
calls the AI model, and results are cached in Redis so duplicate requests
don't burn API credits.

---

## Architecture

```
 Client ──► Express API ──► Redis cache? ── hit ─► return image_url (no AI cost)
                │                 │
                │                 └─ miss ─► S3 or data URI ─► BullMQ queue ─► Worker ─► Replicate
                │                                                                  │
                └──────────────────────────── poll GET /api/result/:jobId ◄────────┘
                                              (status + image_url in Redis)
```

Key ideas:

- **Caching**: `sha256(image + style + model)` → Redis. Identical requests
  return the finished `image_url` with zero Replicate calls.
- **Deduplication**: the hash is also the BullMQ `jobId`, so concurrent
  identical requests produce exactly one worker job.
- **Decoupling**: the API never waits for Replicate. Long-running inference
  runs in a separate worker process you can scale horizontally.
- **Quota**: `usage:{ip}:{date}` counter in Redis with TTL to UTC midnight.

---

## Stack

- Node.js 18+ / Express 4
- Multer (upload), Sharp (resize), Axios (HTTP)
- **ioredis** + **BullMQ** (queue + caching + quotas)
- **Winston** (structured logs)
- Optional **@aws-sdk/client-s3** (input image storage)
- `express-rate-limit` (burst protection), CORS, dotenv

---

## Project structure

```
backend/
├── server.js                       # API entry
├── worker.js                       # Worker entry (run separately)
├── package.json
├── .env.example
├── README.md
└── src/
    ├── config/
    │   ├── env.js                  # Typed env access
    │   ├── redis.js                # ioredis connections
    │   └── modelRegistry.js        # Replicate model → input builder mapping
    ├── controllers/
    │   ├── generateRoom.controller.js
    │   ├── result.controller.js
    │   ├── health.controller.js
    │   └── usage.controller.js
    ├── middlewares/
    │   ├── errorHandler.js
    │   ├── logger.js               # Winston request logger
    │   ├── rateLimiter.js
    │   ├── sanitize.js
    │   ├── upload.js               # Multer (5MB, jpg/png)
    │   └── usageTracker.js         # Redis daily quota
    ├── routes/
    │   ├── generateRoom.routes.js
    │   ├── result.routes.js
    │   ├── health.routes.js
    │   └── usage.routes.js
    ├── services/
    │   ├── imageService.js         # Sharp resize to 1024px
    │   ├── promptService.js        # Style whitelist + prompt template
    │   ├── hashService.js          # Deterministic request hash
    │   ├── storageService.js       # memory | s3
    │   ├── cacheService.js         # result + cache in Redis
    │   └── replicateService.js     # create + poll predictions
    ├── queues/
    │   └── generateRoomQueue.js    # BullMQ producer
    ├── workers/
    │   └── generateRoomWorker.js   # BullMQ consumer
    └── utils/
        └── logger.js               # Winston
```

---

## Setup

### 1. Prerequisites

- **Node.js 18+**
- **Redis 6+** — locally (`docker run -p 6379:6379 redis:7-alpine`) or
  any managed provider (Upstash, Redis Cloud, ElastiCache, Railway…).
- A **Replicate** API token: <https://replicate.com/account/api-tokens>.
- *(Optional)* An S3 bucket if you set `STORAGE_DRIVER=s3`.

### 2. Install

```bash
npm install
```

> `@aws-sdk/client-s3` is declared as an **optional** dependency, so this
> step works even if it fails on exotic platforms. Only `STORAGE_DRIVER=s3`
> requires it.

### 3. Configure

```bash
cp .env.example .env
# then edit .env
```

Minimum required:

```env
PORT=3000
REPLICATE_API_TOKEN=r8_xxx
REDIS_URL=redis://127.0.0.1:6379
```

### 4. Run

Two processes (recommended):

```bash
# terminal 1 — API
npm start

# terminal 2 — worker
npm run start:worker
```

Or one process (simple dev):

```bash
RUN_WORKER_INLINE=true npm start
```

Dev mode (auto-reload):

```bash
npm run dev        # API
npm run dev:worker # worker
```

---

## API

### `POST /api/generate-room`

Submit a room photo + style. Returns immediately with a `job_id`.

- `multipart/form-data`
  - `image` — file, `image/jpeg` or `image/png`, ≤ 5 MB
  - `style` — one of `modern`, `minimalist`, `japanese`, `luxury`

**Response — 202 Accepted (new job):**

```json
{
  "success": true,
  "job_id": "a1b2c3d4e5f6...",
  "status": "processing",
  "poll_url": "/api/result/a1b2c3d4e5f6...",
  "usage": { "used": 1, "limit": 5, "remaining": 4 }
}
```

**Response — 200 OK (cache hit):**

```json
{
  "success": true,
  "job_id": "a1b2c3d4e5f6...",
  "status": "done",
  "image_url": "https://replicate.delivery/.../output.png",
  "cached": true,
  "usage": { "used": 1, "limit": 5, "remaining": 4 }
}
```

### `GET /api/result/:jobId`

Poll until `status === "done"`.

```json
{ "success": true, "status": "processing", "image_url": "" }
```

```json
{
  "success": true,
  "status": "done",
  "image_url": "https://replicate.delivery/.../output.png",
  "prediction_id": "abc123",
  "completed_at": "2026-04-21T10:00:00.000Z"
}
```

```json
{
  "success": true,
  "status": "failed",
  "image_url": "",
  "error": "Replicate prediction failed: ..."
}
```

404 is returned when the job id is unknown or expired.

### `GET /usage`

Caller's current daily quota usage.

```json
{
  "success": true,
  "ip": "127.0.0.1",
  "limit": 5,
  "used": 2,
  "remaining": 3,
  "resetInSeconds": 37982,
  "resetAt": "2026-04-22T00:00:00.000Z"
}
```

### `GET /health`

Liveness + readiness (checks Redis).

```json
{
  "success": true,
  "status": "ok",
  "service": "RoomAI",
  "uptime_seconds": 42,
  "env": "development",
  "redis": true,
  "replicate_configured": true,
  "storage": "memory",
  "model": "adirik/interior-design",
  "timestamp": "2026-04-21T10:00:00.000Z"
}
```

---

## Example usage

### 1. Submit

```bash
curl -X POST http://localhost:3000/api/generate-room \
  -F "image=@/path/to/room.jpg" \
  -F "style=modern"
```

→

```json
{ "success": true, "job_id": "f3e2...", "status": "processing", "poll_url": "/api/result/f3e2..." }
```

### 2. Poll

```bash
curl http://localhost:3000/api/result/f3e2...
```

### PowerShell

```powershell
curl.exe -X POST http://localhost:3000/api/generate-room `
  -F "image=@C:\path\to\room.jpg" `
  -F "style=japanese"
```

---

## Prompt template

```
Redesign this room to be more spacious and aesthetic, {style} interior design,
improve furniture layout, realistic proportions, high quality, natural lighting
```

A curated negative prompt is also sent (blurry, deformed furniture, watermark,
extra windows, etc.). Edit both in `src/services/promptService.js`.

---

## Swapping the Replicate model

Set `REPLICATE_MODEL_VERSION` to either:

1. A **key registered** in `src/config/modelRegistry.js`:
   - `adirik/interior-design` *(default; ControlNet MLSD for interiors)*
   - `stability-ai/stable-diffusion-img2img`
   - `jagilley/controlnet-hough`
2. Or a **raw 64-char version hash** from `replicate.com/<owner>/<model>/versions`.
   A generic `{ image, prompt, negative_prompt }` input is sent — if the model
   needs custom keys, add it to the registry instead.

### Adding a new model

```js
// src/config/modelRegistry.js
'myorg/my-model': {
  version: '0123456789abcdef...',
  buildInput: ({ image, prompt, negativePrompt }) => ({
    image,
    prompt,
    negative_prompt: negativePrompt,
    custom_flag: true,
    steps: 40,
  }),
},
```

---

## Rate limiting, quotas, caching

| Layer          | Where                                     | Default                   |
| -------------- | ----------------------------------------- | ------------------------- |
| Burst limiter  | `express-rate-limit` (`/api/generate-*`)  | 10 req / min / IP         |
| Global limiter | `express-rate-limit` (all routes)         | 60 req / min / IP         |
| Daily quota    | Redis `usage:{ip}:{date}`                 | 5 req / day / IP          |
| Result TTL     | Redis `result:{jobId}`                    | 24 h (`JOB_TTL_SECONDS`)  |
| Cache TTL      | Redis `cache:{hash}`                      | 7 d (`CACHE_TTL_SECONDS`) |

---

## Security

- Strict MIME whitelist (`image/jpeg`, `image/png`) + 5 MB file cap.
- 1 MB JSON/urlencoded body cap.
- `sanitizeBody` strips control characters and caps string length.
- `sanitizeStyle` whitelists `[a-z0-9_-]` only.
- `x-powered-by` disabled; `trust proxy` enabled for accurate `req.ip`.
- Global + endpoint-specific rate limiters.
- Secrets never logged. Winston logs stack traces only in non-production.

---

## Logging

Winston logs to the console by default (colorized, human-readable).
Set `LOG_FILE=./logs/roomai.log` to additionally write rotated JSON logs
(10 MB × 5 files). `LOG_LEVEL` defaults to `info`; use `debug` for extra
detail (e.g. Replicate payload construction).

---

## Scaling

- **Horizontal API scale**: run multiple `node server.js` behind a load
  balancer. All shared state lives in Redis.
- **Horizontal worker scale**: run more `node worker.js` processes —
  BullMQ distributes jobs automatically. Tune `WORKER_CONCURRENCY` per
  process to balance CPU/bandwidth vs. Replicate rate limits.
- **Input storage**: switch `STORAGE_DRIVER=s3` to avoid sending large
  base64 payloads to Replicate and to reduce your server's memory/egress.
- **Cache**: tune `CACHE_TTL_SECONDS` — longer = cheaper but staler.

---

## Shutdown

Both the API and the worker handle `SIGTERM`/`SIGINT` gracefully:

- API stops accepting new requests, flushes in-flight responses, closes
  the BullMQ queue producer, then disconnects Redis.
- Worker drains current jobs, then exits.

---

## License

MIT
