FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/common/package.json ./packages/common/
COPY packages/intelbras-8820i/package.json ./packages/intelbras-8820i/
COPY packages/vault/package.json ./packages/vault/

RUN npm ci

COPY . .
# Builda apenas a API e suas deps de workspace (common, intelbras-8820i, vault).
# O Prisma Client é gerado pelo script `build` da própria API (`prisma generate`
# antes do `nest build`). `generate` não conecta no banco.
RUN npx turbo run build --filter=@syntor/isp-api
RUN test -f apps/api/dist/src/main.js

FROM node:24-alpine AS runner
WORKDIR /app

COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/package-lock.json /app/package-lock.json

# common é compilado (a API valida o contrato em runtime: zod/schemas) — precisa do dist
COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/common/dist ./packages/common/dist
COPY --from=builder /app/packages/intelbras-8820i/package.json ./packages/intelbras-8820i/package.json
COPY --from=builder /app/packages/intelbras-8820i/dist ./packages/intelbras-8820i/dist
COPY --from=builder /app/packages/vault/package.json ./packages/vault/package.json
COPY --from=builder /app/packages/vault/dist ./packages/vault/dist

COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma

RUN npm ci --omit=dev

# Prisma Client é gerado no builder; o npm ci --omit=dev reinstala o stub, então
# trazemos os artefatos gerados (usa driver adapter — sem engine binário).
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

EXPOSE 3000

CMD ["node", "apps/api/dist/src/main.js"]
