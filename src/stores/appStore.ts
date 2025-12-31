// Global app store

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark' | 'system'

interface AppState {
  // Theme
  theme: Theme
  setTheme: (theme: Theme) => void

  // Sidebar
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void

  // Active connection
  activeConnectionId: string | null
  setActiveConnectionId: (id: string | null) => void

  // Active database
  activeDatabase: string | null
  setActiveDatabase: (database: string | null) => void

  // Active table
  activeTable: string | null
  setActiveTable: (table: string | null) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Theme
      theme: 'system',
      setTheme: (theme) => set({ theme }),

      // Sidebar
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      // Active connection
      activeConnectionId: null,
      setActiveConnectionId: (id) =>
        set({ activeConnectionId: id, activeDatabase: null, activeTable: null }),

      // Active database
      activeDatabase: null,
      setActiveDatabase: (database) => set({ activeDatabase: database, activeTable: null }),

      // Active table
      activeTable: null,
      setActiveTable: (table) => set({ activeTable: table }),
    }),
    {
      name: 'sequel-bee-app',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
)
