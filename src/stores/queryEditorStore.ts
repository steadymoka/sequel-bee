// Query editor state management

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { invoke } from '@tauri-apps/api/core'
import type { QueryResult } from '@/types'

export interface QueryTab {
  id: string
  title: string
  content: string
  connectionId: string
  database: string
  isDirty: boolean
  isExecuting: boolean
  results: QueryResult | null
  error: string | null
  executionTime: number | null
}

export interface QueryHistoryItem {
  id: string
  query: string
  database: string
  connectionId: string
  executedAt: string
  executionTime: number
  rowCount: number
  success: boolean
  error?: string
}

interface QueryEditorState {
  // Tabs
  tabs: QueryTab[]
  activeTabId: string | null

  // History
  history: QueryHistoryItem[]
  historySearchQuery: string

  // Actions - Tabs
  createTab: (connectionId: string, database: string) => string
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  updateTabContent: (id: string, content: string) => void
  updateTabTitle: (id: string, title: string) => void

  // Actions - Query Execution
  executeQuery: (tabId: string) => Promise<void>

  // Actions - History
  addToHistory: (item: Omit<QueryHistoryItem, 'id'>) => void
  clearHistory: () => void
  setHistorySearchQuery: (query: string) => void

  // Helpers
  getActiveTab: () => QueryTab | undefined
}

const generateId = () => crypto.randomUUID()

const createDefaultTab = (connectionId: string, database: string): QueryTab => ({
  id: generateId(),
  title: 'Query 1',
  content: '',
  connectionId,
  database,
  isDirty: false,
  isExecuting: false,
  results: null,
  error: null,
  executionTime: null,
})

export const useQueryEditorStore = create<QueryEditorState>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      history: [],
      historySearchQuery: '',

      createTab: (connectionId, database) => {
        const { tabs } = get()
        const tabNumber = tabs.length + 1
        const newTab: QueryTab = {
          ...createDefaultTab(connectionId, database),
          title: `Query ${tabNumber}`,
        }
        set((state) => ({
          tabs: [...state.tabs, newTab],
          activeTabId: newTab.id,
        }))
        return newTab.id
      },

      closeTab: (id) => {
        const { tabs, activeTabId } = get()
        const tabIndex = tabs.findIndex((t) => t.id === id)
        const newTabs = tabs.filter((t) => t.id !== id)

        let newActiveTabId = activeTabId
        if (activeTabId === id) {
          if (newTabs.length > 0) {
            // Activate the previous tab, or the next one if closing the first tab
            const newIndex = Math.max(0, tabIndex - 1)
            newActiveTabId = newTabs[newIndex]?.id || null
          } else {
            newActiveTabId = null
          }
        }

        set({ tabs: newTabs, activeTabId: newActiveTabId })
      },

      setActiveTab: (id) => set({ activeTabId: id }),

      updateTabContent: (id, content) => {
        set((state) => ({
          tabs: state.tabs.map((tab) => (tab.id === id ? { ...tab, content, isDirty: true } : tab)),
        }))
      },

      updateTabTitle: (id, title) => {
        set((state) => ({
          tabs: state.tabs.map((tab) => (tab.id === id ? { ...tab, title } : tab)),
        }))
      },

      executeQuery: async (tabId) => {
        const { tabs, addToHistory } = get()
        const tab = tabs.find((t) => t.id === tabId)
        if (!tab || !tab.content.trim()) return

        // Set executing state
        set((state) => ({
          tabs: state.tabs.map((t) =>
            t.id === tabId ? { ...t, isExecuting: true, error: null, results: null } : t
          ),
        }))

        const startTime = Date.now()

        try {
          const result = await invoke<QueryResult>('execute_query', {
            connectionId: tab.connectionId,
            database: tab.database,
            sql: tab.content,
          })

          const executionTime = Date.now() - startTime

          set((state) => ({
            tabs: state.tabs.map((t) =>
              t.id === tabId
                ? {
                    ...t,
                    isExecuting: false,
                    results: result,
                    error: null,
                    executionTime,
                    isDirty: false,
                  }
                : t
            ),
          }))

          // Add to history
          addToHistory({
            query: tab.content,
            database: tab.database,
            connectionId: tab.connectionId,
            executedAt: new Date().toISOString(),
            executionTime,
            rowCount: result.rowCount,
            success: true,
          })
        } catch (error) {
          const executionTime = Date.now() - startTime
          const errorMessage = error instanceof Error ? error.message : String(error)

          set((state) => ({
            tabs: state.tabs.map((t) =>
              t.id === tabId
                ? {
                    ...t,
                    isExecuting: false,
                    error: errorMessage,
                    results: null,
                    executionTime,
                  }
                : t
            ),
          }))

          // Add to history with error
          addToHistory({
            query: tab.content,
            database: tab.database,
            connectionId: tab.connectionId,
            executedAt: new Date().toISOString(),
            executionTime,
            rowCount: 0,
            success: false,
            error: errorMessage,
          })
        }
      },

      addToHistory: (item) => {
        const historyItem: QueryHistoryItem = {
          ...item,
          id: generateId(),
        }
        set((state) => ({
          history: [historyItem, ...state.history].slice(0, 1000), // Keep last 1000
        }))
      },

      clearHistory: () => set({ history: [] }),

      setHistorySearchQuery: (query) => set({ historySearchQuery: query }),

      getActiveTab: () => {
        const { tabs, activeTabId } = get()
        return tabs.find((t) => t.id === activeTabId)
      },
    }),
    {
      name: 'sequel-bee-query-editor',
      partialize: (state) => ({
        history: state.history,
      }),
    }
  )
)
