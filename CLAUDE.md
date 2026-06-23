# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the monorepo root unless noted.

```bash
npm run build          # build all packages and apps in dependency order
npm run build:clean    # clear Turbo cache then build
npm run dev            # start all apps in watch mode (deps built first)
npm run check-types    # typecheck all packages via Turbo
npm run format         # format all files with Prettier
npm run format:check   # check formatting without writing (CI)
```

To run a single app in dev mode:

```bash
npm run dev --workspace=worker-olts
```

To run a built worker in production:

```bash
node apps/worker-olts/dist/index.js
```

**Always build from the root.** Running `npm run build` inside an app or package won't build workspace dependencies first.

## Architecture

Turborepo monorepo. Node >= 24 required.

```
apps/
  api/                    # NestJS API — HTTP endpoints, publishes tasks to RabbitMQ
  worker-bras/            # Worker for BRAS devices (placeholder)
  worker-olts/            # Worker for OLT devices
  worker-onts/            # NestJS cron worker — syncs ONT inventory into the DB
packages/
  common/                 # Shared message contract (zod schemas + topology) — compiled
  env/                    # Shared env contract (zod-validated `env`, single root .env) — compiled
  prisma/                 # DB owner — PrismaModule/Service + schema.prisma + TypeORM migrations — compiled
  intelbras-8820i/        # Intelbras 8820i OLT driver library
  olt-driver-core/        # OltDriver interface + DriverRegistry (brand/model abstraction)
```

### Package dependency model

- `packages/common` (`@syntor-isp/common`) — the **message contract** between API and workers (single source of truth). Compiled to `dist/` with `tsc` because it ships runtime code (zod schemas, RabbitMQ topology constants, `safeParseEnvelope`/`safeParseNotification`). Depends on `zod`. Must be built before apps that use it.
- `packages/env` (`@syntor-isp/env`) — the **env contract**. Exports a single zod-validated `env` object every app/package reads from (`env.DB_HOST`, `env.RABBITMQ_URL`, …) instead of `ConfigService`/`process.env`. There is **one `.env` at the repo root** (gitignored; `.env.example` documents it); `loadEnvFile()` walks up from `cwd` to find it and loads it into `process.env` (in Docker the vars come from the container env, so no file is required). Validation is **lazy and per-field**: `env.X` validates only `X` on first access, so each app only needs the vars it actually reads (mirrors the old `getOrThrow` semantics + adds format checks). Depends on `zod` + `dotenv`. Build before everything else.
- `packages/prisma` (`@syntor-isp/database`) — the **single owner of everything DB**. Holds `PrismaModule`/`PrismaService` (the service reads connection settings from `@syntor-isp/env`, not `ConfigService`), `prisma/schema.prisma`, the TypeORM datasource + `typeorm/migration/*`, and the `migrate`/`prisma:generate`/`prisma:pull` scripts. Re-exports `@prisma/client`, so apps import Prisma types/enums (`olts`, `onts`, `$Enums`) from `@syntor-isp/database`. `src/` compiles via `tsconfig.build.json`; the root-level CLI files (datasource, `prisma.config.ts`, `scripts/`, `typeorm/`) run under `ts-node` against the base `tsconfig.json` and are excluded from the build. `build` runs `prisma generate && tsc` (generate is offline — needs only the schema). Depends on `@syntor-isp/env`, `@nestjs/common`, `@prisma/client`, `@prisma/adapter-mariadb`.
- `packages/intelbras-8820i` (`@syntor-isp/intelbras-8820i`) — compiled to `dist/` with `tsc`. Must be built before apps that use it.
- `packages/olt-driver-core` (`@syntor-isp/olt-driver-core`) — the `OltDriver` interface and `DriverRegistry` (keyed by `${brand}:${model}`); compiled to `dist/`. Decoupled from the messaging contract.

Turbo builds deps before apps via `dependsOn: ["^build"]`: `env` → `prisma` → apps. Workspace `dependencies` enforce the order — no manual sequencing.

**DB migrations now live in `packages/prisma`.** Run them from there: `npm run migrate -w @syntor-isp/database` (interactive create/up/down), or `migrate:up`/`migrate:down` (TypeORM `migration:run`/`revert` → `prisma db pull` → `prisma generate`). The datasource and `prisma.config.ts` read the root `.env` via `@syntor-isp/env`.

### Message contract (API ↔ workers)

`@syntor-isp/common` defines the versioned envelope every task carries (`v`, `task_id`, `idempotency_key`, `task_type`, `issued_at`, `trace_id`, `device`, `payload`) and the `NotificationMessage` shape workers publish back. The API embeds a full `device` profile (brand, model, host, port, protocol, `credentialRef` — **never raw secrets**) so workers stay stateless and pick the driver from the message. `topology.ts` is the single source for exchange/queue/routing-key names — never hardcode those strings. Both sides validate at the boundary: the API validates before publishing; the worker validates with `safeParseEnvelope` and routes invalid messages to a `*-parking` queue (no crash, no infinite retry).

### intelbras-8820i package structure

```
packages/intelbras-8820i/src/
  Intelbras8820i.ts    # Main class — connection, exec, all public methods
  types/index.ts       # All exported types
  index.ts             # Re-exports class and types
```

The `Intelbras8820i` class supports both SSH (`ssh2`) and Telnet (`telnet-client`). The `timeout` constructor option (default 30 000 ms) controls `execTimeout` on every telnet command — important for commands that produce large output (`onu inventory`, etc.).

**Parsing pattern used across methods:** find the `===` separator line → extract column ranges via regex → slice each data row by those ranges. Exception: `getOnuInventory` uses a per-line regex (`/^gpon\s+(\d+)\s+onu\s+(\d+)\s+…/`) because the Model ID field overflows its fixed-width column. Post-separator lines that don't start with a digit or a filename character are filtered out (catches the telnet shell prompt injected into the output).

### Adding a new OLT method

1. Add the return type(s) to `packages/intelbras-8820i/src/types/index.ts`.
2. Add the public method and private parser to `packages/intelbras-8820i/src/Intelbras8820i.ts`.
3. `src/index.ts` already re-exports everything — no change needed there.

### Adding a new OLT model or brand

1. Implement the device commands. Create `packages/intelbras-8820i/src/<brand>/<model>.ts` (or a new driver package), then re-export from its `src/index.ts`. Exports are flat (not grouped by brand).
2. Implement the `OltDriver` interface from `@syntor-isp/olt-driver-core` (an adapter over the device class). `OltDriver` is `connect`/`disconnect`/`provision`/`deprovision`/`reboot`; each operation receives an `OltDriverContext` whose `progress()` callback turns into `in_progress` notifications.
3. Register a factory in the worker's `apps/worker-olts/src/drivers/registry.ts`: `driverRegistry.register("<brand>", "<model>", (conn) => new YourDriver(conn))`. `ProvisionService` resolves the driver from `device.brand`/`device.model` in the envelope — no orchestration changes needed.

The simulated `MockOltDriver` (currently registered for `intelbras:8820i`) keeps provisioning working until a real driver replaces that factory.

### Turbo cache

If cache goes stale (dist exists without matching tsbuildinfo or vice versa):

```bash
npm run build:clean
```

Or manually:

```bash
rm -rf .turbo packages/intelbras-8820i/.turbo packages/intelbras-8820i/dist packages/intelbras-8820i/tsconfig.tsbuildinfo
npm run build
```

### Docker

Each app `Dockerfile` uses a two-stage build. The runner stage copies the `dist/` + `package.json` of the app and of **every workspace package it needs at runtime**, so `npm ci --omit=dev` can recreate the symlinks and install transitive runtime deps. When adding a workspace dependency to an app, add its copy lines to that app's Dockerfile. Notably: `packages/env` (carries the zod-validated `env`; pulls in `zod` + `dotenv`) is needed by any app that reads config, and `packages/prisma` (carries `PrismaService` + re-exported `@prisma/client`; pulls in `@prisma/adapter-mariadb`) by the DB apps. The Prisma Client itself is generated in the builder by the `@syntor-isp/database` build step; the `api` runner copies `node_modules/.prisma` + `node_modules/@prisma/client` from the builder because `npm ci --omit=dev` reinstalls only the stub.

`docker-compose.yaml` runs the infra (MariaDB + RabbitMQ) plus the apps: `api` and `worker-olts`, each with `deploy.replicas: 2`. The two `api` replicas share the host-port range `3000-3001:3000` (Compose assigns one host port per replica). `worker-olts` exposes no ports — with `prefetch(1)` each replica handles one task at a time, so two replicas double provisioning throughput. Limits: worker 100 MB / 0.5 CPU, api 256 MB / 0.5 CPU. Both build from repo-root context with their app `Dockerfile`. Apps reach infra by service name over `syntor-isp-dev-network` (`amqp://dev:dev@rabbitmq:5672`, `DB_HOST=database`).

### Prettier

Double quotes, semicolons, 2-space indent, 120-char line width (`.prettierrc.json`).
