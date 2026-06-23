import { MigrationInterface, QueryRunner, Table } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreateTableOlts1781966076603 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "olts",
        columns: [
          idColumn(),
          {
            name: "name",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "brand",
            type: "enum",
            enum: ["intelbras", "fiberhome"],
            isNullable: false,
          },
          {
            name: "model",
            type: "enum",
            enum: ["intelbras_8820i", "intelbras_g8", "intelbras_g16"],
            isNullable: false,
          },
          {
            name: "host",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "port",
            type: "int",
            isNullable: false,
          },
          {
            name: "protocol",
            type: "enum",
            enum: ["ssh", "telnet"],
            isNullable: false,
          },
          {
            name: "user",
            type: "varchar",
            isNullable: false,
          },
          {
            name: "password",
            type: "varchar",
            length: "512",
            isNullable: false,
          },
          {
            name: "timeout",
            type: "int",
            isNullable: true,
          },
          timestampColumn("created_at"),
          timestampColumn("updated_at"),
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("olts");
  }
}
