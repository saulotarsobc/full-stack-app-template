import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from "typeorm";

export class AddGroupIdToUsers1784300475600 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn("users", new TableColumn({ name: "group_id", type: "int", isNullable: true }));

    await queryRunner.createForeignKey(
      "users",
      new TableForeignKey({
        name: "FK_USER_GROUP",
        columnNames: ["group_id"],
        referencedTableName: "groups",
        referencedColumnNames: ["id"],
        onDelete: "SET NULL",
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey("users", "FK_USER_GROUP");
    await queryRunner.dropColumn("users", "group_id");
  }
}
