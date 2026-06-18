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
  worker-bras/            # Worker for BRAS devices (placeholder)
  worker-olts/            # Worker for OLT devices
packages/
  common/                 # Shared types only — no build step
  intelbras-8820i/        # Intelbras 8820i OLT driver library
```

### Package dependency model

- `packages/common` (`@syntor-isp/common`) — types only, **not compiled**. Resolved directly from `src/` via `exports` → `./src/index.ts`. No `dist/` exists.
- `packages/intelbras-8820i` (`@syntor-isp/intelbras-8820i`) — compiled to `dist/` with `tsc`. Must be built before apps that use it. Turbo handles this via `dependsOn: ["^build"]`.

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

Create `packages/intelbras-8820i/src/<brand>/<model>.ts`, then re-export from `packages/intelbras-8820i/src/index.ts`. Exports are flat (not grouped by brand).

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

`apps/worker-olts/Dockerfile` uses a two-stage build. The runner stage copies only `dist/` of the app and `packages/intelbras-8820i`, plus all workspace `package.json` files so `npm ci --omit=dev` can create the `@syntor-isp/intelbras-8820i` symlink. `packages/common` has no dist — only its `package.json` is needed.

`docker-compose.yaml` defines both workers with 100 MB memory and 0.5 CPU limits each.

### Prettier

Double quotes, semicolons, 2-space indent, 120-char line width (`.prettierrc.json`).
