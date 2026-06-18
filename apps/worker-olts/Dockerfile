FROM node:24-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app

COPY --from=builder /app/package.json .
COPY --from=builder /app/package-lock.json .

COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/intelbras-8820i/package.json ./packages/intelbras-8820i/package.json
COPY --from=builder /app/packages/intelbras-8820i/dist ./packages/intelbras-8820i/dist

COPY --from=builder /app/apps/worker-olts/package.json ./apps/worker-olts/package.json
COPY --from=builder /app/apps/worker-olts/dist ./apps/worker-olts/dist

RUN npm ci --omit=dev

CMD ["node", "apps/worker-olts/dist/index.js"]
