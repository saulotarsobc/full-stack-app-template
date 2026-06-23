FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY apps/worker-olts/package.json ./apps/worker-olts/
COPY packages/common/package.json ./packages/common/
COPY packages/env/package.json ./packages/env/
COPY packages/intelbras-8820i/package.json ./packages/intelbras-8820i/
COPY packages/olt-driver-core/package.json ./packages/olt-driver-core/
COPY packages/vault/package.json ./packages/vault/

RUN npm ci

COPY . .
# Builda apenas o worker e suas deps de workspace (common, intelbras-8820i, olt-driver-core)
RUN npx turbo run build --filter=@syntor/isp-worker-olts
RUN test -f apps/worker-olts/dist/index.js

FROM node:24-alpine AS runner
WORKDIR /app

COPY --from=builder /app/package.json .
COPY --from=builder /app/package-lock.json .

# common agora é compilado (carrega runtime: zod, topologia, validação) — precisa do dist
COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/common/dist ./packages/common/dist
# env carrega/valida o .env único da raiz (zod + dotenv) em runtime
COPY --from=builder /app/packages/env/package.json ./packages/env/package.json
COPY --from=builder /app/packages/env/dist ./packages/env/dist
COPY --from=builder /app/packages/intelbras-8820i/package.json ./packages/intelbras-8820i/package.json
COPY --from=builder /app/packages/intelbras-8820i/dist ./packages/intelbras-8820i/dist
COPY --from=builder /app/packages/olt-driver-core/package.json ./packages/olt-driver-core/package.json
COPY --from=builder /app/packages/olt-driver-core/dist ./packages/olt-driver-core/dist
COPY --from=builder /app/packages/vault/package.json ./packages/vault/package.json
COPY --from=builder /app/packages/vault/dist ./packages/vault/dist

COPY --from=builder /app/apps/worker-olts/package.json ./apps/worker-olts/package.json
COPY --from=builder /app/apps/worker-olts/dist ./apps/worker-olts/dist

RUN npm ci --omit=dev

CMD ["node", "apps/worker-olts/dist/index.js"]
