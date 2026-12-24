// Preloaded via `ts-node -r` before generate-openapi.ts.
//
// This script runs from packages/api-client, so `tsconfig-paths/register` would
// load THIS package's tsconfig, which has no path aliases. The NestJS API uses
// `@/*` -> `src/*` aliases, so any AppModule import using them fails to resolve.
// Register the API's aliases explicitly (with an absolute baseUrl) so the whole
// AppModule dependency graph loads correctly during OpenAPI generation.
const { resolve } = require("node:path");
const { register } = require("tsconfig-paths");

register({
  baseUrl: resolve(__dirname, "../../../apps/api"),
  paths: { "@/*": ["src/*"] },
});

// Sinaliza a geração antes de importar os módulos da API.
process.env.OPENAPI_GEN = "true";
