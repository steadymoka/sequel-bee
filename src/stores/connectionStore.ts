// Connection store for managing saved connections

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SavedConnection, ConnectionFolder } from '@/types'

interface ConnectionState {
  // Saved connections
  connections: SavedConnection[]
  folders: ConnectionFolder[]

  // Actions
  addConnection: (connection: SavedConnection) => void
  updateConnection: (id: string, updates: Partial<SavedConnection>) => void
  removeConnection: (id: string) => void

  addFolder: (folder: ConnectionFolder) => void
  updateFolder: (id: string, updates: Partial<ConnectionFolder>) => void
  removeFolder: (id: string) => void

  // Helpers
  getConnection: (id: string) => SavedConnection | undefined
  getConnectionsByFolder: (folderId: string | null) => SavedConnection[]
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      connections: [],
      folders: [],

      addConnection: (connection) =>
        set((state) => ({
          connections: [...state.connections, connection],
        })),

      updateConnection: (id, updates) =>
        set((state) => ({
          connections: state.connections.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        })),

      removeConnection: (id) =>
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== id),
        })),

      addFolder: (folder) =>
        set((state) => ({
          folders: [...state.folders, folder],
        })),

      updateFolder: (id, updates) =>
        set((state) => ({
          folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        })),

      removeFolder: (id) =>
        set((state) => ({
          folders: state.folders.filter((f) => f.id !== id),
          // Move connections from removed folder to root
          connections: state.connections.map((c) =>
            c.folderId === id ? { ...c, folderId: undefined } : c
          ),
        })),

      getConnection: (id) => get().connections.find((c) => c.id === id),

      getConnectionsByFolder: (folderId) =>
        get().connections.filter((c) => c.folderId === folderId),
    }),
    {
      name: 'sequel-bee-connections',
    }
  )
)
