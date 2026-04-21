# syntax=docker/dockerfile:1.6

# ───────── Builder: install deps (needs toolchain for sharp) ─────────
FROM node:20-alpine AS deps
WORKDIR /app

# sharp compiles native bindings on Alpine; these are the required build tools.
RUN apk add --no-cache python3 make g++ libc6-compat

COPY package.json ./
# package-lock.json is not committed for the backend, fall back to npm install.
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev --no-audit --no-fund; fi

# ───────── Runtime ─────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000

RUN apk add --no-cache libc6-compat \
    && addgroup -S app && adduser -S app -G app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY server.js worker.js ./
COPY src ./src

RUN mkdir -p /app/logs && chown -R app:app /app
USER app

EXPOSE 4000

CMD ["node", "server.js"]
