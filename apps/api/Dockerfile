FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/common/package.json ./packages/common/
COPY packages/env/package.json ./packages/env/
COPY packages/prisma/package.json ./packages/prisma/
COPY packages/intelbras-8820i/package.json ./packages/intelbras-8820i/
COPY packages/vault/package.json ./packages/vault/

RUN npm ci

COPY . .
# Builda apenas a API e suas deps de workspace (common, env, prisma, …). O
# Prisma Client é gerado pelo build de @syntor-isp/database (`prisma generate`),
# que roda antes do build da API na ordem do Turbo. `generate` não conecta no
# banco.
RUN npx turbo run build --filter=@syntor/isp-api
RUN test -f apps/api/dist/src/main.js

FROM node:24-alpine AS runner
WORKDIR /app

COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/package-lock.json /app/package-lock.json

# common é compilado (a API valida o contrato em runtime: zod/schemas) — precisa do dist
COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/common/dist ./packages/common/dist
# env carrega/valida o .env único da raiz (zod + dotenv) em runtime
COPY --from=builder /app/packages/env/package.json ./packages/env/package.json
COPY --from=builder /app/packages/env/dist ./packages/env/dist
# prisma concentra PrismaService/PrismaModule + Prisma Client (driver mariadb)
COPY --from=builder /app/packages/prisma/package.json ./packages/prisma/package.json
COPY --from=builder /app/packages/prisma/dist ./packages/prisma/dist
COPY --from=builder /app/packages/intelbras-8820i/package.json ./packages/intelbras-8820i/package.json
COPY --from=builder /app/packages/intelbras-8820i/dist ./packages/intelbras-8820i/dist
COPY --from=builder /app/packages/vault/package.json ./packages/vault/package.json
COPY --from=builder /app/packages/vault/dist ./packages/vault/dist

COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/dist ./apps/api/dist

RUN npm ci --omit=dev

# Prisma Client é gerado no builder; o npm ci --omit=dev reinstala o stub, então
# trazemos os artefatos gerados (usa driver adapter — sem engine binário).
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

EXPOSE 3000

CMD ["node", "apps/api/dist/src/main.js"]
