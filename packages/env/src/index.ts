import type { ZodTypeAny } from "zod";
import { loadEnvFile } from "./load.js";
import { envSchema, type Env } from "./schema.js";

export { loadEnvFile, parseEnv } from "./load.js";
export { envSchema, type Env } from "./schema.js";

loadEnvFile();

const shape = envSchema.shape as Record<string, ZodTypeAny>;
const cache = new Map<string, unknown>();

/**
 * Lê e valida **uma** variável sob demanda, contra o seu pedaço do schema.
 *
 * A validação é por campo (não do objeto inteiro) de propósito: cada app só
 * precisa definir as variáveis que realmente usa — o worker-olts lê apenas
 * `RABBITMQ_URL`, a API lê `DB_*`/`PORT`/`RABBITMQ_URL`, etc. Isso preserva a
 * semântica do antigo `ConfigService.getOrThrow` (falha só no acesso a uma
 * variável ausente/ inválida) somando a validação de formato do zod.
 */
function readField(key: string): unknown {
  if (cache.has(key)) {
    return cache.get(key);
  }

  const fieldSchema = shape[key];
  if (!fieldSchema) {
    return undefined;
  }

  loadEnvFile();

  const result = fieldSchema.safeParse(process.env[key]);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join("; ");
    throw new Error(`Variável de ambiente inválida (${key}): ${message}`);
  }

  cache.set(key, result.data);
  return result.data;
}

/**
 * Objeto de ambiente tipado e validado. O acesso a cada propriedade (ex.:
 * `env.DB_HOST`) dispara a validação lazy daquele campo via {@link readField}.
 */
export const env: Env = new Proxy({} as Env, {
  get(_target, prop) {
    if (typeof prop !== "string") {
      return undefined;
    }
    return readField(prop);
  },
  has(_target, prop) {
    return typeof prop === "string" && prop in shape;
  },
});
