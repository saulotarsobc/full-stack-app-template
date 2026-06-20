import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreateTableOnts1781981143058 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "onts",
        columns: [
          idColumn(),
          {
            name: "olt_id",
            type: "int",
            isNullable: true,
          },
          {
            name: "vendor",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "model",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "serial_number",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "mac_address",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "ont_version",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "software_version",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "pon",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "slot",
            type: "varchar",
            isNullable: true,
          },
          timestampColumn("created_at"),
          timestampColumn("updated_at"),
        ],
      }),
    );

    await queryRunner.createForeignKey(
      "onts",
      new TableForeignKey({
        columnNames: ["olt_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "olts",
        onDelete: "SET NULL",
        name: "FK_onts_olt_id",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["serial_number"],
        name: "IDX_onts_serial_number",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["mac_address"],
        name: "IDX_onts_mac_address",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["olt_id"],
        name: "IDX_onts_olt_id",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["vendor"],
        name: "IDX_onts_vendor",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["model"],
        name: "IDX_onts_model",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["ont_version"],
        name: "IDX_onts_ont_version",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["software_version"],
        name: "IDX_onts_software_version",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["pon"],
        name: "IDX_onts_pon",
      }),
    );

    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["slot"],
        name: "IDX_onts_slot",
      }),
    );

    /**
     * Unique composite index on:
     * - olt_id
     * - serial_number
     * - mac_address
     * - pon
     * - slot
     */
    await queryRunner.createIndex(
      "onts",
      new TableIndex({
        columnNames: ["serial_number", "mac_address", "olt_id", "pon", "slot"],
        name: "UQ_onts_serial_mac_olt_pon_slot",
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("onts");
  }
}
