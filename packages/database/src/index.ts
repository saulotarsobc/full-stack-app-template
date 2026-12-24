import { PrismaPg } from "@prisma/adapter-pg";

// Reexporta o Prisma Client gerado (PrismaClient, tipos dos models e enums).
// Consumidores (ex.: apps/api) importam tudo de "@fullstack-app/database" em vez
// de "@prisma/client", mantendo o schema e a geração do client centralizados aqui.
export * from "@prisma/client";

export function createDatabaseAdapter(connectionString: string) {
  if (!/^postgres(?:ql)?:\/\//.test(connectionString)) {
    throw new Error("DATABASE_URL deve ser uma URL PostgreSQL");
  }
  return new PrismaPg({ connectionString });
}
