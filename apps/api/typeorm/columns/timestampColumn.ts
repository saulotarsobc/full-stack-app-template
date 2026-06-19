import { TableColumn } from 'typeorm';

type TimestampColumnName = 'created_at' | 'updated_at';

export const timestampColumn = (
  name: TimestampColumnName = 'created_at',
): TableColumn => {
  return {
    name,
    type: 'timestamp',
    default: 'CURRENT_TIMESTAMP',
    onUpdate: name === 'updated_at' ? 'CURRENT_TIMESTAMP' : null,
    isNullable: false,
  } as TableColumn;
};
