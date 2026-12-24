import { TableColumn } from "typeorm";

export const idColumn = (name = "id", primaryKeyConstraintName?: string) => {
  return new TableColumn({
    name,
    type: "int",
    isPrimary: true,
    primaryKeyConstraintName,
    isGenerated: true,
    generationStrategy: "increment",
  });
};

export const uuidColumn = (name = "id", primaryKeyConstraintName?: string) => {
  return new TableColumn({
    name,
    type: "uuid",
    isPrimary: true,
    primaryKeyConstraintName,
    default: "gen_random_uuid()",
  });
};
