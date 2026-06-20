import "dotenv/config";
import { DataSource } from "typeorm";

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
};

export default new DataSource({
  type: "mysql",
  host: required("DB_HOST"),
  port: Number(process.env.DB_PORT ?? 3306),
  username: required("DB_USER"),
  password: required("DB_PASSWORD"),
  database: required("DB_DATABASE"),
  // Migrations são a única fonte de verdade da estrutura do banco.
  // O schema.prisma é derivado via `prisma db pull` após cada migration.
  migrations: ["typeorm/migration/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false,
  logging: ["error", "warn", "migration"],
});
