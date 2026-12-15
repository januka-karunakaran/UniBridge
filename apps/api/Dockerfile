FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci

FROM deps AS builder
WORKDIR /app
COPY apps/api apps/api
RUN npm run build --workspace=@unibridge/api

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
LABEL org.opencontainers.image.title="unibridge-api" \
      org.opencontainers.image.description="UniBridge NestJS API runtime"

COPY --from=deps /app/package.json /app/package-lock.json ./
COPY --from=deps /app/apps/api/package.json apps/api/package.json
COPY --from=deps /app/apps/web/package.json apps/web/package.json
RUN npm ci --omit=dev --workspace=@unibridge/api --include-workspace-root

COPY --from=builder /app/apps/api/dist apps/api/dist

RUN chown -R node:node /app
USER node

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/api/v1/health/live').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "apps/api/dist/main.js"]
