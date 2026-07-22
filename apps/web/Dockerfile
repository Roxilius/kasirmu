# syntax=docker/dockerfile:1
# Build context = ROOT monorepo (lihat .github/workflows/web-docker.yml: context: .)
# karena apps/web bergantung pada paket workspace @kasirmu/* + pnpm-lock di root.

# ---- Base: Node 22 + pnpm via corepack ----
FROM node:22-alpine AS base
# Patch paket OS (mis. openssl libcrypto3/libssl3) ke versi terbaru di repo Alpine.
RUN apk upgrade --no-cache
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /app

# ---- Builder: install seluruh workspace lalu build web ----
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
# Salin seluruh repo (node_modules/.next/dll dikecualikan via .dockerignore).
# Perlu semua package.json workspace agar pnpm --frozen-lockfile valid.
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter web build
# `public` bisa kosong & tak ter-track git → pastikan ada agar COPY di runner tak gagal.
RUN mkdir -p apps/web/public

# ---- Runner: hanya artefak standalone ----
# FROM node langsung (bukan `base`): runtime cuma butuh binary `node` (CMD node server.js).
FROM node:22-alpine AS runner
# apk upgrade = patch paket OS. rm npm+corepack = keduanya tak dipakai runtime,
# dan dep bundel npm (tar/sigstore/brace-expansion) kena CVE HIGH/CRITICAL di scan image Trivy.
RUN apk upgrade --no-cache && \
  rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
WORKDIR /app

# Output standalone monorepo: server.js ada di apps/web/, node_modules di root standalone.
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public

USER nextjs
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
