import { config } from "dotenv";
import { DataSource } from "typeorm";

config();

export default new DataSource({
  type: "mysql",
  url: process.env["DATABASE_URL"],
  // Migrations são a única fonte de verdade da estrutura do banco.
  // O schema.prisma é derivado via `prisma db pull` após cada migration.
  migrations: ["typeorm/migration/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false,
  logging: ["error", "warn", "migration"],
});
