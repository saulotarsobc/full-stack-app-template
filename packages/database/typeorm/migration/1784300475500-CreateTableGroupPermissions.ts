import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreateTableGroupPermissions1784300475500 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "groups_permissions",
        columns: [
          idColumn(),
          {
            name: "group_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "permission_key",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          timestampColumn("created_at"),
        ],
      }),
    );

    await queryRunner.createIndex(
      "groups_permissions",
      new TableIndex({
        columnNames: ["group_id", "permission_key"],
        name: "UQ_GROUP_PERMISSION",
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      "groups_permissions",
      new TableForeignKey({
        name: "FK_GROUP_PERMISSION_GROUP",
        columnNames: ["group_id"],
        referencedTableName: "groups",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey("groups_permissions", "FK_GROUP_PERMISSION_GROUP");
    await queryRunner.dropIndex("groups_permissions", "UQ_GROUP_PERMISSION");
    await queryRunner.dropTable("groups_permissions");
  }
}
