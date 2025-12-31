// Connection store for managing saved connections

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Connection, ConnectionFolder } from '@/types'

interface ConnectionState {
  // Saved connections
  connections: Connection[]
  folders: ConnectionFolder[]

  // Actions
  addConnection: (connection: Omit<Connection, 'id'>) => Connection
  updateConnection: (id: string, updates: Partial<Connection>) => void
  removeConnection: (id: string) => void
  duplicateConnection: (id: string) => void
  moveToFolder: (connectionId: string, folderId: string | undefined) => void

  addFolder: (name: string) => ConnectionFolder
  updateFolder: (id: string, updates: Partial<ConnectionFolder>) => void
  removeFolder: (id: string) => void

  // Helpers
  getConnection: (id: string) => Connection | undefined
  getConnectionsByFolder: (folderId: string | null) => Connection[]
}

const generateId = () => crypto.randomUUID()

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      connections: [],
      folders: [],

      addConnection: (connection) => {
        const newConnection: Connection = {
          ...connection,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set((state) => ({
          connections: [...state.connections, newConnection],
        }))
        return newConnection
      },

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

      duplicateConnection: (id) => {
        const connection = get().connections.find((c) => c.id === id)
        if (connection) {
          const duplicated: Connection = {
            ...connection,
            id: generateId(),
            name: `${connection.name} (Copy)`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          set((state) => ({
            connections: [...state.connections, duplicated],
          }))
        }
      },

      moveToFolder: (connectionId, folderId) =>
        set((state) => ({
          connections: state.connections.map((c) =>
            c.id === connectionId ? { ...c, folderId, updatedAt: new Date().toISOString() } : c
          ),
        })),

      addFolder: (name) => {
        const newFolder: ConnectionFolder = {
          id: generateId(),
          name,
          order: get().folders.length,
        }
        set((state) => ({
          folders: [...state.folders, newFolder],
        }))
        return newFolder
      },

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
