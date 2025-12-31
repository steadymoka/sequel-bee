// Database operations hook

import { invoke } from '@tauri-apps/api/core'
import type {
  ConnectionConfig,
  TestConnectionResult,
  DatabaseInfo,
  TableInfo,
  TableStructure,
  QueryResult,
} from '@/types'

export function useDatabase() {
  const testConnection = async (
    config: ConnectionConfig,
    password: string
  ): Promise<TestConnectionResult> => {
    return invoke<TestConnectionResult>('test_connection', { config, password })
  }

  const connect = async (config: ConnectionConfig, password: string): Promise<void> => {
    return invoke('connect', { config, password })
  }

  const disconnect = async (connectionId: string): Promise<void> => {
    return invoke('disconnect', { connectionId })
  }

  const isConnected = async (connectionId: string): Promise<boolean> => {
    return invoke<boolean>('is_connected', { connectionId })
  }

  const getDatabases = async (connectionId: string): Promise<DatabaseInfo[]> => {
    return invoke<DatabaseInfo[]>('get_databases', { connectionId })
  }

  const getTables = async (connectionId: string, database: string): Promise<TableInfo[]> => {
    return invoke<TableInfo[]>('get_tables', { connectionId, database })
  }

  const getTableStructure = async (
    connectionId: string,
    database: string,
    table: string
  ): Promise<TableStructure> => {
    return invoke<TableStructure>('get_table_structure', { connectionId, database, table })
  }

  const executeQuery = async (
    connectionId: string,
    database: string,
    sql: string
  ): Promise<QueryResult> => {
    return invoke<QueryResult>('execute_query', { connectionId, database, sql })
  }

  return {
    testConnection,
    connect,
    disconnect,
    isConnected,
    getDatabases,
    getTables,
    getTableStructure,
    executeQuery,
  }
}
