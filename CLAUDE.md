# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands below run from the monorepo root unless noted.

```bash
npm run build          # build all packages and apps in dependency order
npm run dev            # start all apps in watch mode (deps built first)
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

**Always build from the root.** Running `npm run build` or `npm run start` from inside an app directory won't build workspace dependencies first.

## Architecture

This is a Turborepo monorepo managing ISP automation workers.

```
apps/
  worker-bras/     # Worker for BRAS devices
  worker-olts/     # Worker for OLT devices (loops forever, handles errors)
packages/
  common/          # Shared TypeScript types only (Queue type, etc.) — no build step
  olts/            # OLT driver library — compiled to dist/ before apps build
```

### Package dependency model

- `packages/common` — types only, **not compiled**. TypeScript resolves it directly from `src/` via the `exports` field pointing to `./src/index.ts`. No build step exists.
- `packages/olts` — has real code (class-based OLT drivers), **compiled to `dist/`** with `tsc`. Must be built before apps that use it. Turbo handles this via `dependsOn: ["^build"]`.

### Adding a new OLT model

1. Create `packages/olts/src/<brand>/<model>.ts` with a class and its config type.
2. Re-export it from `packages/olts/src/index.ts`.
3. No other wiring needed — Turbo rebuilds `olts` before apps automatically.

### Adding a new OLT brand

Same as above but create `packages/olts/src/<brand>/` directory. The index exports are flat (`export * from "./intelbras/8820i"`), not grouped by brand.

### Turbo cache

`dist/**` and `*.tsbuildinfo` are cached together as outputs. If cache ever gets stale (dist exists without matching tsbuildinfo or vice versa), clean with:

```bash
rm -rf .turbo packages/olts/.turbo packages/olts/dist packages/olts/tsconfig.tsbuildinfo
npm run build
```

### Docker

`apps/worker-olts/Dockerfile` uses a two-stage build. The runner stage copies only the compiled `dist/` of the app and `packages/olts`, plus all workspace `package.json` files so that `npm ci --omit=dev` can create the `node_modules/@isp-workers/intelbras-8820i` symlink. `packages/common` has no dist to copy — only its `package.json` is needed.
