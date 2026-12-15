FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts/package.json packages/contracts/package.json
RUN npm ci

FROM deps AS builder
WORKDIR /app
COPY packages/contracts packages/contracts
RUN npm run build --workspace=@unibridge/contracts
COPY apps/api apps/api
RUN npm run prisma:generate --workspace=@unibridge/api
RUN npm run build --workspace=@unibridge/api
RUN mkdir -p /tmp/prisma-stage && \
    if [ -d /app/apps/api/node_modules/.prisma ]; then cp -r /app/apps/api/node_modules/.prisma /tmp/prisma-stage/app; fi && \
    if [ -d /app/node_modules/.prisma ]; then cp -r /app/node_modules/.prisma /tmp/prisma-stage/root; fi

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
LABEL org.opencontainers.image.title="unibridge-api" \
      org.opencontainers.image.description="UniBridge NestJS API runtime"

COPY --from=deps /app/package.json /app/package-lock.json ./
COPY --from=deps /app/apps/api/package.json apps/api/package.json
COPY --from=deps /app/apps/web/package.json apps/web/package.json
COPY --from=deps /app/packages/contracts/package.json packages/contracts/package.json
RUN npm ci --omit=dev --workspace=@unibridge/api --workspace=@unibridge/contracts --include-workspace-root

COPY --from=builder /tmp/prisma-stage /tmp/prisma-stage
RUN if [ -d /tmp/prisma-stage/app ]; then mkdir -p apps/api/node_modules && cp -r /tmp/prisma-stage/app apps/api/node_modules/.prisma; fi && \
    if [ -d /tmp/prisma-stage/root ]; then cp -r /tmp/prisma-stage/root node_modules/.prisma; fi && \
    rm -rf /tmp/prisma-stage
COPY --from=builder /app/packages/contracts/dist packages/contracts/dist
COPY --from=builder /app/packages/contracts/openapi packages/contracts/openapi
COPY --from=builder /app/apps/api/prisma apps/api/prisma
COPY --from=builder /app/apps/api/dist apps/api/dist

RUN chown -R node:node /app
USER node

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/api/v1/health/live').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "apps/api/dist/main.js"]
