import { config } from "dotenv";
import { DataSource } from "typeorm";

config();

export default new DataSource({
  type: "mysql",
  host: process.env["DB_HOST"],
  port: Number(process.env["DB_PORT"]),
  username: process.env["DB_USER"],
  password: process.env["DB_PASSWORD"],
  database: process.env["DB_DATABASE"],
  // Migrations são a única fonte de verdade da estrutura do banco.
  // O schema.prisma é derivado via `prisma db pull` após cada migration.
  migrations: ["typeorm/migration/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false,
  logging: ["error", "warn", "migration"],
});
