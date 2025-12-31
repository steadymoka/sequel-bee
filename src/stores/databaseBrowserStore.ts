// Database browser state management

import { create } from 'zustand'
import { invoke } from '@tauri-apps/api/core'
import type { DatabaseInfo, TableInfo, TableStructure, QueryResult } from '@/types'

export interface Filter {
  column: string
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'is_null' | 'is_not_null'
  value: string
}

export interface TableData {
  columns: { name: string; dataType: string }[]
  rows: unknown[][]
  totalCount: number
  page: number
  pageSize: number
}

interface DatabaseBrowserState {
  // Connection
  connectionId: string | null

  // Databases
  databases: DatabaseInfo[]
  currentDatabase: string | null
  isLoadingDatabases: boolean

  // Tables
  tables: TableInfo[]
  currentTable: string | null
  isLoadingTables: boolean
  tableSearchQuery: string

  // Table Structure
  tableStructure: TableStructure | null
  isLoadingStructure: boolean

  // Table Data
  tableData: TableData | null
  isLoadingData: boolean
  page: number
  pageSize: number
  sortColumn: string | null
  sortDirection: 'asc' | 'desc'
  filters: Filter[]

  // Active tab
  activeTab: 'structure' | 'contents' | 'query'

  // Actions
  setConnectionId: (id: string | null) => void
  loadDatabases: () => Promise<void>
  selectDatabase: (name: string) => Promise<void>
  loadTables: () => Promise<void>
  selectTable: (name: string) => Promise<void>
  loadTableStructure: () => Promise<void>
  loadTableData: () => Promise<void>
  setTableSearchQuery: (query: string) => void
  setActiveTab: (tab: 'structure' | 'contents' | 'query') => void
  setPage: (page: number) => void
  setPageSize: (size: number) => void
  setSort: (column: string | null, direction: 'asc' | 'desc') => void
  addFilter: (filter: Filter) => void
  removeFilter: (index: number) => void
  clearFilters: () => void
  refresh: () => Promise<void>
  reset: () => void
}

const initialState = {
  connectionId: null,
  databases: [],
  currentDatabase: null,
  isLoadingDatabases: false,
  tables: [],
  currentTable: null,
  isLoadingTables: false,
  tableSearchQuery: '',
  tableStructure: null,
  isLoadingStructure: false,
  tableData: null,
  isLoadingData: false,
  page: 1,
  pageSize: 50,
  sortColumn: null,
  sortDirection: 'asc' as const,
  filters: [],
  activeTab: 'structure' as const,
}

export const useDatabaseBrowserStore = create<DatabaseBrowserState>((set, get) => ({
  ...initialState,

  setConnectionId: (id) => {
    set({ connectionId: id })
    if (id) {
      get().loadDatabases()
    } else {
      get().reset()
    }
  },

  loadDatabases: async () => {
    const { connectionId } = get()
    if (!connectionId) return

    set({ isLoadingDatabases: true })
    try {
      const databases = await invoke<DatabaseInfo[]>('get_databases', {
        connectionId,
      })
      set({ databases, isLoadingDatabases: false })
    } catch (error) {
      console.error('Failed to load databases:', error)
      set({ isLoadingDatabases: false })
    }
  },

  selectDatabase: async (name) => {
    set({
      currentDatabase: name,
      currentTable: null,
      tables: [],
      tableStructure: null,
      tableData: null,
    })
    await get().loadTables()
  },

  loadTables: async () => {
    const { connectionId, currentDatabase } = get()
    if (!connectionId || !currentDatabase) return

    set({ isLoadingTables: true })
    try {
      const tables = await invoke<TableInfo[]>('get_tables', {
        connectionId,
        database: currentDatabase,
      })
      set({ tables, isLoadingTables: false })
    } catch (error) {
      console.error('Failed to load tables:', error)
      set({ isLoadingTables: false })
    }
  },

  selectTable: async (name) => {
    set({
      currentTable: name,
      tableStructure: null,
      tableData: null,
      page: 1,
      sortColumn: null,
      sortDirection: 'asc',
      filters: [],
    })
    await get().loadTableStructure()
    if (get().activeTab === 'contents') {
      await get().loadTableData()
    }
  },

  loadTableStructure: async () => {
    const { connectionId, currentDatabase, currentTable } = get()
    if (!connectionId || !currentDatabase || !currentTable) return

    set({ isLoadingStructure: true })
    try {
      const structure = await invoke<TableStructure>('get_table_structure', {
        connectionId,
        database: currentDatabase,
        table: currentTable,
      })
      set({ tableStructure: structure, isLoadingStructure: false })
    } catch (error) {
      console.error('Failed to load table structure:', error)
      set({ isLoadingStructure: false })
    }
  },

  loadTableData: async () => {
    const {
      connectionId,
      currentDatabase,
      currentTable,
      page,
      pageSize,
      sortColumn,
      sortDirection,
      filters,
    } = get()
    if (!connectionId || !currentDatabase || !currentTable) return

    set({ isLoadingData: true })
    try {
      const result = await invoke<QueryResult>('get_table_data', {
        connectionId,
        database: currentDatabase,
        table: currentTable,
        options: {
          page,
          pageSize,
          sortColumn,
          sortDirection,
          filters,
        },
      })

      set({
        tableData: {
          columns: result.columns,
          rows: result.rows,
          totalCount: result.rowCount,
          page,
          pageSize,
        },
        isLoadingData: false,
      })
    } catch (error) {
      console.error('Failed to load table data:', error)
      set({ isLoadingData: false })
    }
  },

  setTableSearchQuery: (query) => set({ tableSearchQuery: query }),

  setActiveTab: (tab) => {
    set({ activeTab: tab })
    if (tab === 'contents' && !get().tableData && get().currentTable) {
      get().loadTableData()
    }
  },

  setPage: (page) => {
    set({ page })
    get().loadTableData()
  },

  setPageSize: (pageSize) => {
    set({ pageSize, page: 1 })
    get().loadTableData()
  },

  setSort: (column, direction) => {
    set({ sortColumn: column, sortDirection: direction, page: 1 })
    get().loadTableData()
  },

  addFilter: (filter) => {
    set((state) => ({ filters: [...state.filters, filter], page: 1 }))
    get().loadTableData()
  },

  removeFilter: (index) => {
    set((state) => ({
      filters: state.filters.filter((_, i) => i !== index),
      page: 1,
    }))
    get().loadTableData()
  },

  clearFilters: () => {
    set({ filters: [], page: 1 })
    get().loadTableData()
  },

  refresh: async () => {
    const { activeTab, currentTable } = get()
    if (currentTable) {
      await get().loadTableStructure()
      if (activeTab === 'contents') {
        await get().loadTableData()
      }
    }
    await get().loadTables()
  },

  reset: () => set(initialState),
}))
