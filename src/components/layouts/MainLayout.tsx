// Main layout component

import { ReactNode, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { ConnectionFormModal } from '@/features/connections'
import { useConnectionStore, useAppStore } from '@/stores'
import { useDatabase } from '@/hooks/useDatabase'
import type { Connection } from '@/types'

interface MainLayoutProps {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate()
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false)
  const [editingConnection, setEditingConnection] = useState<Connection | null>(null)

  const { addConnection, updateConnection } = useConnectionStore()
  const { setActiveConnectionId } = useAppStore()
  const { connect } = useDatabase()

  const handleNewConnection = () => {
    setEditingConnection(null)
    setIsConnectionModalOpen(true)
  }

  const handleEditConnection = (connection: Connection) => {
    setEditingConnection(connection)
    setIsConnectionModalOpen(true)
  }

  const handleSelectConnection = async (connection: Connection) => {
    try {
      await connect(connection)
      setActiveConnectionId(connection.id)
      navigate(`/connection/${connection.id}`)
    } catch (error) {
      console.error('Failed to connect:', error)
      // TODO: Show error toast
    }
  }

  const handleSaveConnection = (connectionData: Omit<Connection, 'id'>) => {
    if (editingConnection) {
      updateConnection(editingConnection.id, connectionData)
    } else {
      addConnection(connectionData)
    }
    setIsConnectionModalOpen(false)
    setEditingConnection(null)
  }

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          onNewConnection={handleNewConnection}
          onEditConnection={handleEditConnection}
          onSelectConnection={handleSelectConnection}
        />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>

      <ConnectionFormModal
        open={isConnectionModalOpen}
        onOpenChange={setIsConnectionModalOpen}
        connection={editingConnection}
        onSave={handleSaveConnection}
      />
    </div>
  )
}
