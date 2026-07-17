import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreateTableGroups1784300475446 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "groups",
        columns: [
          idColumn(),
          {
            name: "name",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "description",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "is_system",
            type: "boolean",
            isNullable: false,
            default: 0,
          },
          timestampColumn("created_at"),
          timestampColumn("updated_at"),
        ],
      }),
    );

    await queryRunner.createIndex(
      "groups",
      new TableIndex({ columnNames: ["name"], name: "UQ_GROUP_NAME", isUnique: true }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex("groups", "UQ_GROUP_NAME");
    await queryRunner.dropTable("groups");
  }
}
