export type SqlFieldType =
  | 'BIGINT'
  | 'INT'
  | 'TINYINT'
  | 'VARCHAR'
  | 'DECIMAL'
  | 'DATE'
  | 'DATETIME'
  | 'TEXT'
  | 'LONGTEXT'
  | 'JSON'

export type SqlIndexType = 'NONE' | 'INDEX' | 'UNIQUE'
export type GeneratorPreset = 'business' | 'mapping'

export interface FieldRow {
  _key: string
  name: string
  type: SqlFieldType
  length: string
  nullable: boolean
  defaultValue: string
  comment: string
  primary: boolean
  autoIncrement: boolean
  unsigned: boolean
  indexType: SqlIndexType
}

export interface GeneratorFormState {
  tableName: string
  tableComment: string
  moduleName: string
  engine: string
  charset: string
  collation: string
  autoIncrementStart: number
  includePrimaryId: boolean
  useUnsignedId: boolean
  includeStatusField: boolean
  includeRemarkField: boolean
  includeAuditFields: boolean
  includeDeletedField: boolean
  includeDropStatement: boolean
  includeAutoIncrementStatement: boolean
}

export const fieldTypeOptions: Array<{ label: string; value: SqlFieldType }> = [
  { label: 'BIGINT', value: 'BIGINT' },
  { label: 'INT', value: 'INT' },
  { label: 'TINYINT', value: 'TINYINT' },
  { label: 'VARCHAR', value: 'VARCHAR' },
  { label: 'DECIMAL', value: 'DECIMAL' },
  { label: 'DATE', value: 'DATE' },
  { label: 'DATETIME', value: 'DATETIME' },
  { label: 'TEXT', value: 'TEXT' },
  { label: 'LONGTEXT', value: 'LONGTEXT' },
  { label: 'JSON', value: 'JSON' }
]
