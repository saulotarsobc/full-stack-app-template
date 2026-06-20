FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/common/package.json ./packages/common/

RUN npm ci

COPY . .

# URL da API embutida no bundle (NEXT_PUBLIC_* é resolvido em build-time).
# Default aponta para o host, pois o browser acessa a API pela porta publicada.
ARG NEXT_PUBLIC_API_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# Builda só a web e suas deps de workspace (common). Output: standalone.
RUN npx turbo run build --filter=@syntor/isp-web
RUN test -f apps/web/.next/standalone/apps/web/server.js

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0

# Output standalone do Next já traz server.js + node_modules mínimos.
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static

EXPOSE 3001

CMD ["node", "apps/web/server.js"]
