// Database types matching Rust backend

export interface SSHConfig {
  host: string
  port: number
  username: string
  password?: string
  privateKeyPath?: string
}

export interface Connection {
  id: string
  name: string
  host: string
  port: number
  username: string
  password?: string
  database?: string
  color?: string
  folderId?: string
  sshConfig?: SSHConfig
  useSSL?: boolean
  connectionTimeout?: number
  createdAt?: string
  updatedAt?: string
  lastConnectedAt?: string
}

// Alias for backward compatibility
export type ConnectionConfig = Connection
export type SshConfig = SSHConfig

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

// Connection with saved metadata (stored locally) - alias for Connection
export type SavedConnection = Connection

export type ConnectionColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'gray'

export interface ConnectionFolder {
  id: string
  name: string
  parentId?: string
  order: number
}
