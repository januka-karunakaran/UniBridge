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
COPY apps/web apps/web
RUN npm run build --workspace=@unibridge/web

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
LABEL org.opencontainers.image.title="unibridge-web" \
      org.opencontainers.image.description="UniBridge Next.js web application"

COPY --from=deps /app/package.json /app/package-lock.json ./
COPY --from=deps /app/apps/api/package.json apps/api/package.json
COPY --from=deps /app/apps/web/package.json apps/web/package.json
COPY --from=deps /app/packages/contracts/package.json packages/contracts/package.json
RUN npm ci --omit=dev --workspace=@unibridge/web --workspace=@unibridge/contracts --include-workspace-root

COPY --from=builder /app/packages/contracts/dist packages/contracts/dist
COPY --from=builder /app/packages/contracts/openapi packages/contracts/openapi
COPY --from=builder /app/apps/web/.next apps/web/.next
COPY --from=builder /app/apps/web/next.config.ts apps/web/next.config.ts

RUN chown -R node:node /app
USER node

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "run", "start", "--workspace=@unibridge/web"]
