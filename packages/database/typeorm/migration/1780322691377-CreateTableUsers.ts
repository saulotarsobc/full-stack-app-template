import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreateTableUsers1780322691377 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "users",
        columns: [
          idColumn(),
          {
            name: "name",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "email",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "password",
            type: "varchar",
            isNullable: false,
          },
          timestampColumn("created_at"),
          timestampColumn("updated_at"),
        ],
      }),
    );

    await queryRunner.createIndex(
      "users",
      new TableIndex({
        columnNames: ["email"],
        name: "UQ_USER_EMAIL",
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex("users", "UQ_USER_EMAIL");
    await queryRunner.dropTable("users");
  }
}
