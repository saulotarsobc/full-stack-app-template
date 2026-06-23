export { PrismaModule } from "./prisma.module.js";
export { PrismaService } from "./prisma.service.js";

// Re-exporta o Prisma Client para que as apps importem tipos e enums
// (`olts`, `onts`, `$Enums`, …) de `@syntor-isp/database`, mantendo este pacote
// como dono único de tudo que diz respeito ao banco.
export * from "@prisma/client";
