import type { ZodTypeAny } from "zod";
import { loadEnvFile } from "./load";
import { envSchema, type Env } from "./schema";

export { loadEnvFile, parseEnv } from "./load";
export { envSchema, type Env } from "./schema";

loadEnvFile();

const shape = envSchema.shape as Record<string, ZodTypeAny>;
const cache = new Map<string, unknown>();

/**
 * Lê e valida **uma** variável sob demanda, contra o seu pedaço do schema.
 *
 * A validação é por campo (não do objeto inteiro) de propósito: a API só
 * valida as variáveis que realmente lê no momento do acesso. Isso preserva a
 * semântica do antigo `ConfigService.getOrThrow` (falha só no acesso a uma
 * variável ausente/inválida) somando a validação de formato do zod.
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