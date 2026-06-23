// Config do Prisma CLI (generate / db pull). As variáveis vêm do `.env` único da
// raiz do monorepo, localizado e carregado por @syntor-isp/env.
import { loadEnvFile } from "@syntor-isp/env";
import { defineConfig } from "prisma/config";

loadEnvFile();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
