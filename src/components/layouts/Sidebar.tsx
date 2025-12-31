// Sidebar component

import { Plus, Database, ChevronRight, RefreshCw } from 'lucide-react'
import { useAppStore, useConnectionStore } from '@/stores'
import { cn } from '@/lib/utils'

interface SidebarProps {
  onNewConnection?: () => void
}

export function Sidebar({ onNewConnection }: SidebarProps) {
  const { sidebarCollapsed, activeConnectionId, activeDatabase } = useAppStore()
  const { connections } = useConnectionStore()

  if (sidebarCollapsed) {
    return (
      <aside className="flex w-12 flex-col items-center border-r border-border bg-card py-3">
        <button
          onClick={onNewConnection}
          className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          title="New Connection"
        >
          <Plus className="h-5 w-5" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card">
      {/* Connections Section */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-medium uppercase text-muted-foreground">Connections</span>
        <button
          onClick={onNewConnection}
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          title="New Connection"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Connection List */}
      <div className="flex-1 overflow-y-auto p-2">
        {connections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Database className="h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">No connections yet</p>
            <button onClick={onNewConnection} className="mt-2 text-sm text-primary hover:underline">
              Add your first connection
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {connections.map((connection) => (
              <ConnectionItem
                key={connection.id}
                connection={connection}
                isActive={activeConnectionId === connection.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tables Section (shown when connected) */}
      {activeConnectionId && activeDatabase && (
        <>
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <span className="text-xs font-medium uppercase text-muted-foreground">Tables</span>
            <button
              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              title="Refresh"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto border-t border-border p-2">
            {/* Placeholder for tables */}
            <p className="py-4 text-center text-sm text-muted-foreground">
              Select a database to view tables
            </p>
          </div>
        </>
      )}
    </aside>
  )
}

interface ConnectionItemProps {
  connection: {
    id: string
    name: string
    host: string
    color?: string
  }
  isActive: boolean
}

function ConnectionItem({ connection, isActive }: ConnectionItemProps) {
  const colorMap: Record<string, string> = {
    red: 'bg-red-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    gray: 'bg-gray-500',
  }

  return (
    <button
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm',
        isActive ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'
      )}
    >
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          connection.color ? colorMap[connection.color] : 'bg-muted-foreground'
        )}
      />
      <div className="flex-1 truncate">
        <div className="truncate font-medium">{connection.name}</div>
        <div className="truncate text-xs text-muted-foreground">{connection.host}</div>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  )
}
