import * as React from 'react'
import {
  Database,
  MoreVertical,
  Folder,
  Plus,
  Pencil,
  Trash2,
  Copy,
  FolderPlus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Connection, ConnectionFolder } from '@/types/database'
import { useConnectionStore } from '@/stores/connectionStore'

interface ConnectionListProps {
  onSelect: (connection: Connection) => void
  onEdit: (connection: Connection) => void
  onNew: () => void
}

const COLOR_CLASSES: Record<string, string> = {
  gray: 'bg-gray-500',
  red: 'bg-red-500',
  orange: 'bg-orange-500',
  yellow: 'bg-yellow-500',
  green: 'bg-green-500',
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  pink: 'bg-pink-500',
}

export function ConnectionList({ onSelect, onEdit, onNew }: ConnectionListProps) {
  const { connections, folders, removeConnection, addFolder, moveToFolder } = useConnectionStore()
  const [contextMenu, setContextMenu] = React.useState<{
    x: number
    y: number
    connection: Connection
  } | null>(null)
  const [expandedFolders, setExpandedFolders] = React.useState<Set<string>>(new Set())

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev)
      if (next.has(folderId)) {
        next.delete(folderId)
      } else {
        next.add(folderId)
      }
      return next
    })
  }

  const handleContextMenu = (e: React.MouseEvent, connection: Connection) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, connection })
  }

  const closeContextMenu = () => setContextMenu(null)

  React.useEffect(() => {
    const handleClick = () => closeContextMenu()
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  const handleCreateFolder = () => {
    const name = prompt('Enter folder name:')
    if (name) {
      addFolder(name)
    }
  }

  const connectionsByFolder = React.useMemo(() => {
    const grouped: Record<string, Connection[]> = { '': [] }
    folders.forEach((folder) => {
      grouped[folder.id] = []
    })
    connections.forEach((conn) => {
      const folderId = conn.folderId || ''
      if (!grouped[folderId]) {
        grouped[folderId] = []
      }
      grouped[folderId].push(conn)
    })
    return grouped
  }, [connections, folders])

  const renderConnection = (connection: Connection) => (
    <div
      key={connection.id}
      className="group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
      onClick={() => onSelect(connection)}
      onContextMenu={(e) => handleContextMenu(e, connection)}
    >
      <span
        className={cn(
          'h-2.5 w-2.5 shrink-0 rounded-full',
          COLOR_CLASSES[connection.color || 'gray']
        )}
      />
      <Database className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="flex-1 truncate text-sm">{connection.name}</span>
      <button
        className="rounded p-1 opacity-0 hover:bg-muted group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation()
          handleContextMenu(e, connection)
        }}
      >
        <MoreVertical className="h-4 w-4 text-muted-foreground" />
      </button>
    </div>
  )

  const renderFolder = (folder: ConnectionFolder) => {
    const isExpanded = expandedFolders.has(folder.id)
    const folderConnections = connectionsByFolder[folder.id] || []

    return (
      <div key={folder.id}>
        <div
          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
          onClick={() => toggleFolder(folder.id)}
        >
          <Folder
            className={cn('h-4 w-4 shrink-0 transition-transform', isExpanded && 'text-primary')}
          />
          <span className="flex-1 truncate text-sm font-medium">{folder.name}</span>
          <span className="text-xs text-muted-foreground">{folderConnections.length}</span>
        </div>
        {isExpanded && (
          <div className="ml-4 border-l border-border pl-2">
            {folderConnections.map(renderConnection)}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-sm font-medium">Connections</span>
        <div className="flex gap-1">
          <button
            className="rounded p-1 hover:bg-accent"
            onClick={handleCreateFolder}
            title="New Folder"
          >
            <FolderPlus className="h-4 w-4 text-muted-foreground" />
          </button>
          <button className="rounded p-1 hover:bg-accent" onClick={onNew} title="New Connection">
            <Plus className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Connection List */}
      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {folders.map(renderFolder)}
        {connectionsByFolder['']?.map(renderConnection)}

        {connections.length === 0 && (
          <div className="py-8 text-center text-muted-foreground">
            <Database className="mx-auto mb-2 h-8 w-8 opacity-50" />
            <p className="text-sm">No connections yet</p>
            <button className="mt-2 text-sm text-primary hover:underline" onClick={onNew}>
              Add your first connection
            </button>
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 min-w-[160px] rounded-md border border-border bg-popover p-1 shadow-md"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            onClick={() => {
              onSelect(contextMenu.connection)
              closeContextMenu()
            }}
          >
            <Database className="h-4 w-4" />
            Connect
          </button>
          <button
            className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            onClick={() => {
              onEdit(contextMenu.connection)
              closeContextMenu()
            }}
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button
            className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            onClick={() => {
              // Duplicate connection
              closeContextMenu()
            }}
          >
            <Copy className="h-4 w-4" />
            Duplicate
          </button>

          {folders.length > 0 && (
            <>
              <div className="my-1 h-px bg-border" />
              <div className="px-2 py-1 text-xs text-muted-foreground">Move to folder</div>
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                  onClick={() => {
                    moveToFolder(contextMenu.connection.id, folder.id)
                    closeContextMenu()
                  }}
                >
                  <Folder className="h-4 w-4" />
                  {folder.name}
                </button>
              ))}
              {contextMenu.connection.folderId && (
                <button
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                  onClick={() => {
                    moveToFolder(contextMenu.connection.id, undefined)
                    closeContextMenu()
                  }}
                >
                  <Folder className="h-4 w-4" />
                  Remove from folder
                </button>
              )}
            </>
          )}

          <div className="my-1 h-px bg-border" />
          <button
            className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-red-500 hover:bg-accent"
            onClick={() => {
              if (confirm('Are you sure you want to delete this connection?')) {
                removeConnection(contextMenu.connection.id)
              }
              closeContextMenu()
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
