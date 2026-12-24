import { config } from "dotenv";
import { DataSource } from "typeorm";

config();

const url = process.env.DATABASE_URL;
if (!url || !/^postgres(?:ql)?:\/\//.test(url)) {
  throw new Error("Configure DATABASE_URL com uma URL PostgreSQL em packages/database/.env");
}

export default new DataSource({
  type: "postgres",
  url,
  // Migrations são a única fonte de verdade da estrutura do banco.
  // O schema.prisma é derivado via `prisma db pull` após cada migration.
  migrations: ["typeorm/migration/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false,
  logging: ["error", "warn", "migration"],
});
