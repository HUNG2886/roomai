# RoomAI — Full Stack

Monorepo combining the RoomAI frontend (Next.js 14) and backend
(Express + Redis + BullMQ + Replicate). Run the whole stack — Redis,
API, worker, and the Next.js web app — with a single Docker command.

## Architecture

```
Browser ─► web (Next.js :3000) ─► api (Express :4000) ─► Redis ◄─► worker ─► Replicate
```

- `web` — Next.js app. Uploads the room photo and polls the API for
  the generated image.
- `api` — Express server. Validates input, caches by request hash,
  enforces per-IP daily quota, and enqueues generation jobs.
- `worker` — BullMQ consumer. Calls Replicate and writes the result
  back to Redis.
- `redis` — cache, queue, and quota store.

The frontend and backend talk to each other **directly** over HTTP
using `NEXT_PUBLIC_API_URL`; CORS is controlled by `CORS_ORIGIN` on
the backend.

## Quick start (Docker)

Prerequisites: Docker Desktop or Docker Engine + `docker compose`.

```bash
cp .env.example .env
# then edit .env and set REPLICATE_API_TOKEN
docker compose up --build
```

Then open:

- Web app: <http://localhost:3000>
- API health: <http://localhost:4000/health>

Stop the stack:

```bash
docker compose down
```

Wipe Redis state as well:

```bash
docker compose down -v
```

## Environment variables

All services share the root `.env` file. The most important ones:

| Variable                  | Where      | Notes                                                             |
| ------------------------- | ---------- | ----------------------------------------------------------------- |
| `REPLICATE_API_TOKEN`     | api/worker | **Required.** Get one at replicate.com/account/api-tokens.        |
| `REPLICATE_MODEL_VERSION` | api/worker | Model key or raw 64-char version hash.                            |
| `REDIS_URL`               | api/worker | Defaults to `redis://redis:6379` (compose-internal host).         |
| `CORS_ORIGIN`             | api        | Comma-separated list of allowed browser origins.                  |
| `NEXT_PUBLIC_API_URL`     | web (build)| Baked into the client bundle — rebuild `web` after changing it.   |
| `API_PORT` / `WEB_PORT`   | host       | Override if 4000/3000 are already in use on the host.             |

Because `NEXT_PUBLIC_*` variables are inlined at **build time**,
changing `NEXT_PUBLIC_API_URL` requires rebuilding:

```bash
docker compose up -d --build web
```

## Running locally without Docker

You still need a Redis instance (Docker one-liner:
`docker run -p 6379:6379 redis:7-alpine`). Then:

```bash
# backend
cd backend
cp .env.example .env
npm install
npm start            # API on :4000
npm run start:worker # worker, in a second terminal

# frontend
cd ../frontend
cp .env.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev          # web on :3000
```

## Project layout

```
.
├── backend/               Express API + BullMQ worker (see backend/README.md)
├── frontend/              Next.js 14 app (see frontend/README.md)
├── docker-compose.yml     Redis + api + worker + web
└── .env.example           Combined env template
```

## Deploying to split hosts

Frontend on Vercel, backend on a VPS / Fly.io / Railway:

1. Deploy `backend/` (it already has its own `Dockerfile`). Set
   `CORS_ORIGIN` to your Vercel domain(s).
2. In the Vercel project settings, set `NEXT_PUBLIC_API_URL` to the
   backend's public URL and redeploy.
3. Point the backend at a managed Redis (Upstash, Redis Cloud, etc.)
   via `REDIS_URL`.

---

## Deploy miễn phí: Vercel + Render + Upstash

Khuyến nghị cho đi demo / test không tốn tiền.

```
Vercel (Next.js)  ─►  Render free web service (API + Worker inline)  ─►  Upstash Redis (free)
```

**Giới hạn free tier cần biết:**
- Render free web service **ngủ sau 15 phút** không có traffic. Request đầu tiên khi ngủ mất ~30s để dậy.
- Upstash free: **10.000 commands/ngày**, 256 MB. Đủ cho test cá nhân.
- Vercel Hobby: miễn phí cho cá nhân, không thương mại.

Repo đã chuẩn bị sẵn: `frontend/vercel.json`, `backend/Dockerfile`, `render.yaml`
blueprint, và backend hỗ trợ `RUN_WORKER_INLINE=true` để chạy cả API + Worker
trong 1 process (tiết kiệm slot free service).

### Bước 1 — Upstash Redis (miễn phí)

1. Đăng ký tại <https://upstash.com>.
2. **Create Database** → chọn region gần server Render của bạn
   (Singapore/Frankfurt/Oregon). Type: **Regional** (free).
3. Ở tab **Details**, copy giá trị **UPSTASH_REDIS_URL** (dạng
   `rediss://default:<password>@<id>.upstash.io:6379` — bắt đầu bằng
   `rediss://`, có `s`). `ioredis` tự bật TLS khi thấy `rediss://`.

### Bước 2 — Push repo lên GitHub

```powershell
git init
git add .
git commit -m "Initial commit"
# Tạo repo trên GitHub rồi:
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

### Bước 3 — Backend lên Render (blueprint)

1. Vào <https://dashboard.render.com> → **New +** → **Blueprint**.
2. Chọn repo GitHub vừa push. Render tự đọc `render.yaml` ở root.
3. Ở trang xác nhận, điền 3 biến môi trường được đánh dấu `sync: false`:
   - `REPLICATE_API_TOKEN` = token của bạn từ replicate.com/account/api-tokens
   - `REDIS_URL` = URL Upstash từ Bước 1 (nhớ `rediss://...`)
   - `CORS_ORIGIN` = tạm để `*` → sẽ siết lại sau khi có domain Vercel
4. Apply → Render build và deploy. Sau ~2-3 phút sẽ có URL dạng
   `https://roomai-api.onrender.com`.
5. Test: mở `https://roomai-api.onrender.com/health` → phải thấy
   `"redis": true` và `"replicate_configured": true`.

### Bước 4 — Frontend lên Vercel

1. Vào <https://vercel.com> → **Add New** → **Project** → import repo.
2. Ở bước **Configure Project**:
   - **Root Directory**: chọn `frontend/`.
   - Framework: Next.js (auto-detect).
   - **Environment Variables** → thêm:
     - `NEXT_PUBLIC_API_URL` = URL backend Render, ví dụ
       `https://roomai-api.onrender.com`
     - `NEXT_PUBLIC_SITE_URL` = URL sẽ được Vercel cấp (để trống ở lần đầu,
       thêm sau cũng được)
3. **Deploy**. Sau ~1-2 phút có URL `https://<project>.vercel.app`.

### Bước 5 — Siết CORS sau khi có domain Vercel

1. Vào Render → service `roomai-api` → **Environment** → sửa:
   ```
   CORS_ORIGIN=https://<project>.vercel.app
   ```
   Muốn cho cả preview deploys: thêm dấu phẩy và
   `https://<project>-*.vercel.app` (hoặc tạm để nhiều origin
   `https://a.vercel.app,https://b.vercel.app`).
2. Render sẽ tự restart service. Xong.

### Kiểm tra

Mở `https://<project>.vercel.app`, upload ảnh phòng, nhấn Generate.
Request đầu tiên có thể chờ ~30s (Render dậy khỏi sleep) + 30-90s
Replicate. Các lần sau ảnh giống → cache hit Redis → trả gần như tức thì.

### Khi hết quota free

- Upstash hết 10k commands/ngày: BullMQ sẽ retry, lỗi trong log; đợi reset
  UTC midnight hoặc nâng cấp gói pay-as-you-go (~$0.2 cho 100k commands).
- Render free bất tiện vì ngủ: nâng lên **Starter $7/tháng** → không ngủ,
  không sleep cold-start.
- Vercel Hobby đủ dùng trừ khi bandwidth lớn.
