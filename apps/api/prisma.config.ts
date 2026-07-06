// Config do Prisma CLI (generate / db pull). As variáveis vêm do `.env` único da
// raiz do monorepo, localizado e carregado por src/env.
import { loadEnvFile } from "./src/env";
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
