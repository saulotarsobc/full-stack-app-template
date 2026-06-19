FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/common/package.json ./packages/common/

RUN npm ci

COPY . .
# Gera o Prisma Client (necessário para o nest build compilar). `generate` não
# conecta no banco; DATABASE_URL dummy só satisfaz o parse da config.
RUN cd apps/api && DATABASE_URL="mysql://user:pass@db:3306/db" npx prisma generate
# Builda apenas a API e suas deps de workspace (common) — não o monorepo inteiro
RUN npx turbo run build --filter=@syntor/isp-api
RUN test -f apps/api/dist/src/main.js

FROM node:24-alpine AS runner
WORKDIR /app

COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/package-lock.json /app/package-lock.json

# common é compilado (a API valida o contrato em runtime: zod/schemas) — precisa do dist
COPY --from=builder /app/packages/common/package.json ./packages/common/package.json
COPY --from=builder /app/packages/common/dist ./packages/common/dist

COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/dist ./apps/api/dist

RUN npm ci --omit=dev

# Prisma Client é gerado no builder; o npm ci --omit=dev reinstala o stub, então
# trazemos os artefatos gerados (usa driver adapter — sem engine binário).
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client

EXPOSE 3000

CMD ["node", "apps/api/dist/src/main.js"]
