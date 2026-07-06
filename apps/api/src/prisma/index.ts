export { PrismaModule } from "./prisma.module";
export { PrismaService } from "./prisma.service";

// Re-exporta o Prisma Client para que os módulos da API importem tipos e enums
// (`olts`, `onts`, `$Enums`, …) de um único ponto (`src/prisma`).
export * from "@prisma/client";
