import { TableColumn } from "typeorm";

enum TimestampColumnName {
  CREATED_AT = "created_at",
  UPDATED_AT = "updated_at",
}

export const timestampColumn = (name: TimestampColumnName = TimestampColumnName.CREATED_AT): TableColumn => {
  return new TableColumn({
    name,
    type: "timestamptz",
    default: "CURRENT_TIMESTAMP",
    isNullable: false,
  });
};
