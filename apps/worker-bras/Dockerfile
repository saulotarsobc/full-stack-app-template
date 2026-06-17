FROM node:krypton-alpine3.24 AS builder
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build

FROM node:krypton-alpine3.24 AS runner
WORKDIR /app

COPY --from=builder /app/package.json .
COPY --from=builder /app/package-lock.json .

COPY --from=builder /app/packages/common/package.json ./packages/common/package.json

COPY --from=builder /app/apps/worker-bras/package.json ./apps/worker-bras/package.json
COPY --from=builder /app/apps/worker-bras/dist ./apps/worker-bras/dist

RUN npm ci --omit=dev

CMD ["node", "apps/worker-bras/dist/index.js"]
