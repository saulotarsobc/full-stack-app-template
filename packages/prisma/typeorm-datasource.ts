import { env } from "@syntor-isp/env";
import { DataSource } from "typeorm";

export default new DataSource({
  type: "mysql",
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  // Migrations são a única fonte de verdade da estrutura do banco.
  // O schema.prisma é derivado via `prisma db pull` após cada migration.
  migrations: ["typeorm/migration/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false,
  logging: ["error", "warn", "migration"],
});
