import { z } from "zod";

/**
 * Schema único de variáveis de ambiente do monorepo.
 *
 * Todas as apps leem deste contrato. Campos usados por todas as apps (banco,
 * RabbitMQ, Vault) são obrigatórios; os específicos de uma app ficam opcionais.
 */
export const envSchema = z.object({
  // App
  PORT: z.coerce.number().int().positive().default(3000),

  // Database
  DATABASE_URL: z.string().min(1),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_DATABASE: z.string().min(1),

  // Minio
  MINIO_ACCESS_KEY: z.string().optional(),
  MINIO_SECRET_KEY: z.string().optional(),
  MINIO_ENDPOINT: z.string().optional(),
  MINIO_PORT: z.coerce.number().int().positive().optional(),
  MINIO_USE_SSL: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  MINIO_BUCKET: z.string().optional(),

  // Redis
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z.coerce.number().int().positive().optional(),
  REDIS_PASSWORD: z.string().optional(),

  // RabbitMQ
  RABBITMQ_URL: z.string().regex(/^amqps?:\/\/.+/, "RABBITMQ_URL deve ser uma URL AMQP (amqp:// ou amqps://)"),
  RABBITMQ_HOST: z.string().optional(),
  RABBITMQ_PORT: z.coerce.number().int().positive().optional(),
  RABBITMQ_USER: z.string().optional(),
  RABBITMQ_PASSWORD: z.string().optional(),

  // Vault — openssl rand -hex 32
  VAULT_KEY: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;
