# Repository Guidelines

## Project Structure & Module Organization

- `apps/api/src/`: NestJS modules, authentication, integrations, and retention operations.
- `apps/web/`: Next.js pages in `app/`, feature components in `components/`, and helpers in `lib/`. Use Mantine and Phosphor icons; styles live in `app/globals.css` and `theme.ts`.
- `packages/database/`: TypeORM migrations and generated Prisma schema/client.
- `packages/api-client/`: Swagger/Orval generation and the shared API client.

## Build, Test, and Development Commands

Use Node.js 24+ and pnpm 12. Copy `.env.example` files as described in `README.md`.

- `pnpm install`: install dependencies.
- `docker compose up -d database redis`: start local dependencies.
- `pnpm dev:api`, `pnpm dev:web`: run API (4000) and web (4001) separately.
- `pnpm build`: build workspaces in dependency order.
- `pnpm check-types`: check TypeScript across workspaces.
- `pnpm test`: run session-origin and API suites.
- `pnpm format` / `pnpm lint`: apply API Prettier formatting / ESLint autofixes.

## Coding Style & Naming Conventions

Use TypeScript, two-space indentation, double quotes, semicolons, trailing commas, and a 120-column Prettier width. Name React components in PascalCase. Follow NestJS filenames: `retention.service.ts`, `retention.controller.ts`, and `retention.module.ts`; keep DTOs in `dtos/` and Swagger decorators in `*.swagger.ts` files.
