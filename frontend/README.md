# RoomAI — Frontend

A production-ready Next.js 14 (App Router) SaaS frontend for RoomAI, an AI app
that redesigns rooms from a photo. Pairs with a separate backend API.

## Stack

- **Next.js 14** (App Router, Server + Client Components)
- **React 18**, **TypeScript**
- **TailwindCSS** + dark mode (`next-themes`)
- **Axios** for API calls (multipart upload)
- **Zustand** (persisted) for client state
- **react-dropzone** (drag & drop)
- **react-hot-toast** (notifications)
- **lucide-react** (icons)

## File structure

```
src/
  app/
    layout.tsx              # Root layout, theme, toaster, navbar, footer, SEO
    page.tsx                # Landing page
    dashboard/page.tsx      # Upload + style selector + generate
    result/page.tsx         # Before/after, download, regenerate
    robots.ts, sitemap.ts   # SEO
    globals.css
  components/
    Navbar.tsx, Footer.tsx, ThemeToggle.tsx, UsagePill.tsx, Skeleton.tsx
    providers/ThemeProvider.tsx
    landing/{Hero,BeforeAfter,Pricing,Testimonials,CTA}.tsx
    dashboard/{Dropzone,StyleSelector,UsageIndicator,GenerateButton}.tsx
    result/ResultView.tsx
  hooks/
    useImageUpload.ts
    useGenerateRoom.ts
  lib/
    api.ts        # Axios client + generateRoom()
    store.ts      # Zustand store (persisted)
    constants.ts  # STYLES, FREE_LIMIT, size limits
    validate.ts   # File type + size validation
    resizeImage.ts# Client-side resize (max 1024px)
    cn.ts         # clsx helper
```

## Backend contract

The frontend calls your external backend:

```
POST ${NEXT_PUBLIC_API_URL}/api/generate-room
Content-Type: multipart/form-data

Fields:
- image: File (JPG/PNG, <= 5MB; client auto-resizes to 1024px max edge)
- style: "modern" | "minimalist" | "japanese" | "luxury"

200 OK:
{
  "url": "https://cdn.example.com/....jpg",
  "remainingQuota": 4,   // optional
  "id": "gen_..."        // optional
}
```

The client also accepts `resultUrl`, `result_url`, or `output` as aliases for `url`.
Error responses should return JSON with `message` or `error`.

**CORS**: the browser calls your backend directly, so configure CORS to allow
your frontend origin (`Access-Control-Allow-Origin`).

## Environment variables

Copy `.env.example` → `.env.local`:

```
NEXT_PUBLIC_API_URL=https://api.roomai.app
# Optional:
NEXT_PUBLIC_SITE_URL=https://roomai.app
```

If `NEXT_PUBLIC_API_URL` is missing, the app shows a toast error on generate.

Remote image hosts are allow-listed in `next.config.mjs` (`images.remotePatterns`).
Add your backend / CDN host there.

## Run locally

```bash
npm install
cp .env.example .env.local   # then edit NEXT_PUBLIC_API_URL
npm run dev
# open http://localhost:3000
```

## Build / deploy

```bash
npm run build
npm start
```

Deploy to Vercel:

1. Push this folder to a Git repo.
2. Import it on [vercel.com](https://vercel.com). Framework is auto-detected (Next.js).
3. In **Project Settings → Environment Variables**, add `NEXT_PUBLIC_API_URL`.
4. Deploy. `vercel.json` adds sensible security headers.

## Key features

- **Landing** — Hero, Before/After showcase, Pricing (Free / Pro), Testimonials, CTA.
- **Dashboard** — Drag & drop (react-dropzone), preview, 4 style presets, usage bar, generate button disabled when quota is reached.
- **Result** — Before vs. after with skeleton loading, Download (blob fallback), Regenerate.
- **Security** — JPG/PNG only, 5MB max, client resize to 1024px before sending.
- **UX** — skeleton loaders, fade-in animations, disabled-while-loading states, toast notifications.
- **Theme** — system / light / dark via `next-themes`, toggle in navbar.
- **SEO** — metadata, Open Graph, Twitter, robots.ts, sitemap.ts.

## Notes

- Usage count is persisted in `localStorage` as a client-side hint. The
  **real** quota must be enforced on the backend; wire
  `response.remainingQuota` into the store if your backend returns it.
- `File` objects cannot be persisted to localStorage; the uploaded image is
  in-memory only. Reloading the dashboard clears it.
