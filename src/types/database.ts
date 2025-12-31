// Database types matching Rust backend

export interface ConnectionConfig {
  id: string
  name: string
  host: string
  port: number
  username: string
  database?: string
  sshEnabled: boolean
  sshConfig?: SshConfig
}

export interface SshConfig {
  host: string
  port: number
  username: string
  authMethod: 'password' | 'key'
  privateKeyPath?: string
}

export interface DatabaseInfo {
  name: string
  characterSet?: string
  collation?: string
}

export interface TableInfo {
  name: string
  engine?: string
  rowCount?: number
  dataLength?: number
  comment?: string
}

export interface ColumnInfo {
  name: string
  dataType: string
  nullable: boolean
  defaultValue?: string
  extra?: string
  key?: string
  comment?: string
}

export interface IndexInfo {
  name: string
  columns: string[]
  unique: boolean
  indexType?: string
}

export interface ForeignKeyInfo {
  name: string
  column: string
  referenceTable: string
  referenceColumn: string
  onDelete?: string
  onUpdate?: string
}

export interface TableStructure {
  columns: ColumnInfo[]
  indexes: IndexInfo[]
  foreignKeys: ForeignKeyInfo[]
}

export interface QueryResult {
  columns: QueryColumn[]
  rows: unknown[][]
  rowCount: number
  affectedRows: number
  executionTimeMs: number
}

export interface QueryColumn {
  name: string
  dataType: string
}

export interface TestConnectionResult {
  success: boolean
  message: string
  latencyMs?: number
  serverVersion?: string
}

// Connection with saved metadata (stored locally)
export interface SavedConnection extends ConnectionConfig {
  color?: ConnectionColor
  folderId?: string
  createdAt: string
  updatedAt: string
  lastConnectedAt?: string
}

export type ConnectionColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray'

export interface ConnectionFolder {
  id: string
  name: string
  parentId?: string
  order: number
}
