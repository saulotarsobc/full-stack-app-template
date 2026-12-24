import { TableColumn } from "typeorm";

type TimestampColumnName = "created_at" | "updated_at";

export const timestampColumn = (name: TimestampColumnName = "created_at"): TableColumn => {
  return new TableColumn({
    name,
    type: "timestamptz",
    default: "CURRENT_TIMESTAMP",
    isNullable: false,
  });
};
