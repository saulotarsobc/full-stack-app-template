FROM node:26-bookworm-slim AS base
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g "$(node -p "require('./package.json').packageManager")"
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/database/package.json packages/database/
COPY packages/api-client/package.json packages/api-client/

FROM base AS build
RUN pnpm install --frozen-lockfile
RUN apt-get update && apt-get install -y --no-install-recommends openssl && apt-get clean
COPY . .
RUN pnpm build && mkdir -p apps/web/public && \
    cp -r "$(dirname "$(realpath packages/database/node_modules/@prisma/client)")/../.prisma" /tmp/generated

FROM base AS dependencies
RUN pnpm --filter '{apps/api}...' install --prod --frozen-lockfile
COPY --from=build /tmp/generated /tmp/generated
RUN test -d packages/database/node_modules/@prisma/client && cp -r /tmp/generated "$(dirname "$(realpath packages/database/node_modules/@prisma/client)")/../.prisma" && \
    cd packages/database && node -e "require('@prisma/client')"

FROM node:26-bookworm-slim AS api
WORKDIR /app
ENV NODE_ENV=production PORT=4000
COPY --from=dependencies /app/ ./
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/database/dist ./packages/database/dist
USER node
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]

FROM node:26-bookworm-slim AS web
WORKDIR /app
ENV NODE_ENV=production PORT=4001 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 4001
CMD ["node", "apps/web/server.js"]
