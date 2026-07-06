import { config as loadDotenv } from "dotenv";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { envSchema, type Env } from "./schema";

/**
 * Sobe na árvore de diretórios a partir de `start` até achar a raiz do
 * monorepo. A raiz é identificada pelo `pnpm-workspace.yaml` (ou por um
 * package.json que declare `workspaces`). Retorna esse diretório ou
 * `undefined` se não encontrar.
 */
function findRepoRoot(start: string): string | undefined {
  let dir = start;

  while (true) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      return dir;
    }

    const pkgPath = join(dir, "package.json");
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { workspaces?: unknown };
        if (pkg.workspaces) {
          return dir;
        }
      } catch {
        // package.json ilegível — segue subindo.
      }
    }

    const parent = dirname(dir);
    if (parent === dir) {
      return undefined;
    }
    dir = parent;
  }
}

let dotenvLoaded = false;

/**
 * Carrega o `.env` único da raiz do monorepo em `process.env` (idempotente, não
 * sobrescreve variáveis já presentes). Em produção (Docker) as variáveis vêm do
 * ambiente do container e nenhum arquivo é exigido — por isso a ausência do
 * `.env` não é erro.
 */
export function loadEnvFile(): void {
  if (dotenvLoaded) {
    return;
  }
  dotenvLoaded = true;

  const root = findRepoRoot(process.cwd());
  if (!root) {
    return;
  }

  const envPath = join(root, ".env");
  if (existsSync(envPath)) {
    loadDotenv({ path: envPath });
  }
}

/**
 * Carrega o `.env` (se houver) e valida `process.env` contra o schema. Lança um
 * erro com a lista de campos inválidos quando a validação falha.
 */
export function parseEnv(): Env {
  loadEnvFile();

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(`Variáveis de ambiente inválidas:\n${issues}`);
  }

  return result.data;
}