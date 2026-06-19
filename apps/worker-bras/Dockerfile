FROM node:krypton-alpine3.24 AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/worker-bras/package.json ./apps/worker-bras/
COPY apps/worker-olts/package.json ./apps/worker-olts/
COPY packages/common/package.json ./packages/common/
COPY packages/intelbras-8820i/package.json ./packages/intelbras-8820i/

RUN npm ci

COPY . .
RUN npm run build
RUN test -f apps/worker-bras/dist/index.js

FROM node:krypton-alpine3.24 AS runner
WORKDIR /app

COPY --from=builder /app/package.json .
COPY --from=builder /app/package-lock.json .

COPY --from=builder /app/packages/common/package.json ./packages/common/package.json

COPY --from=builder /app/apps/worker-bras/package.json ./apps/worker-bras/package.json
COPY --from=builder /app/apps/worker-bras/dist ./apps/worker-bras/dist

RUN npm ci --omit=dev

CMD ["node", "apps/worker-bras/dist/index.js"]
